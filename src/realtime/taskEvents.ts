import { PubSub } from 'graphql-subscriptions';
import type { Task } from '../types';

export type TaskEventType = 'CREATED' | 'UPDATED' | 'DELETED';

export interface TaskEvent {
    type: TaskEventType;
    task: Task;
}

interface SubscriptionEvents {
    [event: string]: unknown;
    TASK_EVENTS: TaskEvent;
}

export const taskEventsPubSub = new PubSub<SubscriptionEvents>();

export function publishTaskEvent(type: TaskEventType, task: Task): Promise<void> {
    return taskEventsPubSub.publish('TASK_EVENTS', { type, task });
}
