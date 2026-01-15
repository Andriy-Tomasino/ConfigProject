import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { sessionsSeed } from './data/training-data';
import {
  EnrollParticipantPayload,
  Enrollment,
  Instructor,
  TrainingSession,
} from './training.types';

@Injectable()
export class AppService {
  private readonly sessions: TrainingSession[] = sessionsSeed;

  constructor(){}

  getSessions():TrainingSession[]{
    return this.sessions.map((s) => this.cloneSession(s));
  }

  getCategories(): string[]{
    const categories = this.sessions.flatMap((s) => s.category);
    return [...new Set(categories)];
  }

  enrollInSession(sessionId:string, payload:EnrollParticipantPayload){
    const session = this.findSession(sessionId);

    const enrollment: Enrollment = {
      id: `enroll-${Date.now()}`,
      ...payload,
    };

    session.enrollments.push(enrollment);

    return this.cloneSession(session);
  }

  private findSession(sessionId: string): TrainingSession {
    const session = this.sessions.find((item) => item.id === sessionId);

    if (!session) {
      throw new NotFoundException('Training session not found');
    }

    return session;
  }

  private cloneSession(session: TrainingSession): TrainingSession {
    return {
      ...session,
      tags: [...session.tags],
      enrollments: session.enrollments.map((enrollment) => ({ ...enrollment })),
    };
  }
}
