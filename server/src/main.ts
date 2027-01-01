import 'reflect-metadata';
import { Module, Controller, Get, Req, Res } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { WsAdapter } from '@nestjs/platform-ws';
import type { Request, Response } from 'express';
import express from 'express';
import path from 'node:path';
import os from 'node:os';
import { existsSync } from 'node:fs';
import { ClassroomGateway } from './gateway';
import { lessons } from './classroom';

const legacyRedirects: Record<string, string> = {
  '/portal.html': '/', '/teacher.html': '/classroom/teacher_drunk.html',
  '/teacher_drunk.html': '/classroom/teacher_drunk.html', '/teacher_cooking.html': '/classroom/teacher_cooking.html',
  '/student.html': '/classroom/student_drunk.html', '/student_drunk.html': '/classroom/student_drunk.html',
  '/student_cooking.html': '/classroom/student_cooking.html',
  ...Object.fromEntries(['Cooking', 'Drunk', 'Dust', 'Fire', 'Oil', 'WeatherForecast'].map((name) => [`/${name}.html`, `/simulations/${name}.html`]))
};

function localIp() {
  for (const interfaces of Object.values(os.networkInterfaces())) {
    for (const network of interfaces ?? []) if (network.family === 'IPv4' && !network.internal) return network.address;
  }
  return '127.0.0.1';
}

@Controller()
class InfoController {
  @Get('/api/info')
  info(@Req() request: Request) {
    const host = process.env.PUBLIC_HOST ?? localIp();
    const port = Number(process.env.PORT ?? 8000);
    const base = process.env.PUBLIC_URL ?? `${request.protocol}://${host}:${port}`;
    return {
      local_ip: host, port, portal_url: `${base}/`,
      lessons: Object.fromEntries(Object.entries(lessons).map(([id, lesson]) => [id, {
        id, title: lesson.title, icon: lesson.icon, badge: lesson.badge,
        teacher_url: `${base}/${lesson.teacher_page}`, student_url: `${base}/${lesson.student_page}`
      }]))
    };
  }

  @Get('/')
  index(@Res() response: Response) {
    const indexPath = path.resolve(process.cwd(), '../web/dist/index.html');
    if (existsSync(indexPath)) return response.sendFile(indexPath);
    return response.redirect('/index.html');
  }

  @Get(Object.keys(legacyRedirects))
  legacy(@Req() request: Request, @Res() response: Response) {
    const target = legacyRedirects[request.path];
    return response.redirect(307, target + (request.url.includes('?') ? request.url.slice(request.url.indexOf('?')) : ''));
  }
}

@Module({ controllers: [InfoController], providers: [ClassroomGateway] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.useWebSocketAdapter(new WsAdapter(app));
  const webDist = path.resolve(process.cwd(), '../web/dist');
  const sourceRoot = path.resolve(process.cwd(), '..');
  app.use(express.static(webDist));
  for (const directory of ['assets', 'simulations', 'classroom', 'mockups']) {
    app.use(`/${directory}`, express.static(path.join(sourceRoot, directory)));
  }
  await app.listen(Number(process.env.PORT ?? 8000), '0.0.0.0');
}

bootstrap();
