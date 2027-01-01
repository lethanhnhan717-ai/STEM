import { Logger } from '@nestjs/common';
import { WebSocketGateway, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import type WebSocket from 'ws';
import { classroom, lessons, type AnswerMap, type NoteMap } from './classroom';

type Message = Record<string, unknown> & { type?: string; lesson?: string };
type Client = WebSocket & { role?: 'teacher' | 'student'; lessonId?: string; studentId?: string };

function send(socket: WebSocket, message: Record<string, unknown>) {
  if (socket.readyState === 1) socket.send(JSON.stringify(message));
}

function broadcast(sockets: Iterable<WebSocket>, message: Record<string, unknown>) {
  for (const socket of sockets) send(socket, message);
}

@WebSocketGateway({ path: '/ws' })
export class ClassroomGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ClassroomGateway.name);

  handleConnection(client: Client) {
    client.lessonId = 'cooking';
    client.on('message', (raw) => {
      try {
        const data = JSON.parse(String(raw)) as Message;
        this.handleMessage(client, data);
      } catch (error) {
        this.logger.warn(`Invalid WebSocket message: ${String(error)}`);
        send(client, { type: 'error', message: 'Tin nhắn không hợp lệ.' });
      }
    });
  }

  handleDisconnect(client: Client) {
    const session = classroom.get(client.lessonId ?? 'cooking');
    if (client.role === 'teacher') session.teachers.delete(client);
    if (client.role === 'student' && client.studentId) {
      const student = session.students.get(client.studentId);
      if (student) student.ws = null;
      broadcast(session.teachers, { type: 'stats_update', stats: session.stats() });
    }
  }

  private handleMessage(client: Client, data: Message) {
    const lessonId = data.lesson || client.lessonId || 'cooking';
    const session = classroom.get(lessonId);
    const teacherUpdate = () => broadcast(session.teachers, { type: 'stats_update', stats: session.stats() });

    switch (data.type) {
      case 'teacher_join': {
        client.role = 'teacher';
        client.lessonId = lessonId;
        session.teachers.add(client);
        send(client, {
          type: 'init_teacher', lesson_id: lessonId, local_ip: process.env.PUBLIC_HOST ?? 'localhost',
          port: Number(process.env.PORT ?? 8000), stats: session.stats(), latest_sim: session.latestSim,
          available_lessons: Object.entries(lessons).map(([id, lesson]) => ({ id, title: lesson.short_title, icon: lesson.icon }))
        });
        break;
      }
      case 'student_join': {
        client.role = 'student';
        client.lessonId = lessonId;
        const student = session.addStudent(client, String(data.name ?? 'Học sinh'));
        client.studentId = student.id;
        send(client, { type: 'joined_ack', lesson_id: lessonId, student_id: student.id, name: student.name,
          quiz_unlocked: session.quizUnlocked, quiz_accepting: session.quizAccepting, latest_sim: session.latestSim });
        teacherUpdate();
        break;
      }
      case 'submit_quiz': {
        const id = String(data.student_id ?? client.studentId ?? '');
        const student = session.quizAccepting ? session.submitQuiz(id, (data.answers ?? {}) as AnswerMap, (data.notes ?? {}) as NoteMap) : null;
        if (!student) send(client, { type: 'submit_ack', success: false, message: 'Cổng nhận bài hiện đang khóa hoặc không tìm thấy học sinh.' });
        else {
          send(client, { type: 'submit_ack', lesson_id: lessonId, success: true, score: student.score, quiz_unlocked: session.quizUnlocked });
          teacherUpdate();
        }
        break;
      }
      case 'broadcast_sim':
        session.latestSim = data.sim_state ?? null;
        broadcast([...session.students.values()].map((student) => student.ws).filter((ws): ws is WebSocket => Boolean(ws)),
          { type: 'sim_broadcast', lesson_id: lessonId, sim_state: session.latestSim });
        break;
      case 'unlock_quiz':
        session.quizUnlocked = Boolean(data.unlocked ?? true);
        broadcast([...session.students.values()].map((student) => student.ws).filter((ws): ws is WebSocket => Boolean(ws)),
          { type: 'quiz_unlocked_change', lesson_id: lessonId, quiz_unlocked: session.quizUnlocked });
        teacherUpdate();
        break;
      case 'toggle_accepting':
        session.quizAccepting = Boolean(data.accepting ?? true);
        broadcast([...session.students.values()].map((student) => student.ws).filter((ws): ws is WebSocket => Boolean(ws)),
          { type: 'quiz_accepting_change', lesson_id: lessonId, quiz_accepting: session.quizAccepting });
        teacherUpdate();
        break;
      case 'generate_mock':
        session.generateMockStudents(Number(data.count ?? 25));
        teacherUpdate();
        break;
      case 'reset_session':
        session.reset();
        broadcast([...session.students.values()].map((student) => student.ws).filter((ws): ws is WebSocket => Boolean(ws)),
          { type: 'session_reset', lesson_id: lessonId });
        teacherUpdate();
        break;
      default:
        send(client, { type: 'error', message: 'Loại tin nhắn không được hỗ trợ.' });
    }
  }
}
