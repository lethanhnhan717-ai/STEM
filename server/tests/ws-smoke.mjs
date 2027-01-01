import WebSocket from 'ws';
import assert from 'node:assert/strict';

const url = process.env.TEST_WS_URL ?? 'ws://127.0.0.1:8765/ws';
const connect = () => new Promise((resolve, reject) => {
  const socket = new WebSocket(url);
  socket.once('open', () => resolve(socket));
  socket.once('error', reject);
});
const next = (socket, type) => new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error(`Timeout waiting for ${type}`)), 3000);
  const listener = (raw) => {
    const message = JSON.parse(String(raw));
    if (message.type !== type) return;
    clearTimeout(timeout);
    socket.off('message', listener);
    resolve(message);
  };
  socket.on('message', listener);
});
const send = (socket, message) => socket.send(JSON.stringify(message));

const teacher = await connect();
const teacherInit = next(teacher, 'init_teacher');
send(teacher, { type: 'teacher_join', lesson: 'cooking' });
assert.equal((await teacherInit).lesson_id, 'cooking');

const student = await connect();
const joined = next(student, 'joined_ack');
send(student, { type: 'student_join', lesson: 'cooking', name: 'Kiểm thử' });
const { student_id } = await joined;
assert.ok(student_id);

const submitted = next(student, 'submit_ack');
send(student, { type: 'submit_quiz', lesson: 'cooking', student_id,
  answers: { 1: 0, 2: 1, 3: 0, 4: 0, 5: 0 }, notes: {} });
assert.equal((await submitted).score, 5);

const reset = next(student, 'session_reset');
send(teacher, { type: 'reset_session', lesson: 'cooking' });
assert.equal((await reset).lesson_id, 'cooking');

student.close();
teacher.close();
console.log('WebSocket join, scoring and reset OK');
