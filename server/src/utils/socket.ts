import type { Server } from 'socket.io';
import type { IMessage } from '../models/MessageModel.js';

let io: Server | null = null;

export const setSocketServer = (socketServer: Server) => {
    io = socketServer;
};

export const getMessageRoomId = (userIdA: string, userIdB: string) =>
    `chat:${[userIdA, userIdB].sort().join(':')}`;

export const emitMessageToRoom = (message: IMessage) => {
    if (!io) {
        return;
    }

    const senderId = message.sender._id?.toString() ?? message.sender.toString();
    const receiverId = message.receiver._id?.toString() ?? message.receiver.toString();
    io.to(getMessageRoomId(senderId, receiverId)).emit('message', message);
};
