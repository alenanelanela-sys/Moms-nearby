import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppStore } from '../store/store';
import {
  getChats,
  getChatMessages,
  sendMessage as apiSendMessage,
  createChat,
} from '../api/api';
import { ChatMessage } from '../types';

const SOCKET_URL = 'http://localhost:3001';

export function useChat() {
  const socketRef = useRef<Socket | null>(null);
  const {
    myProfile,
    chats,
    setChats,
    currentChat,
    setCurrentChat,
    messages,
    setMessages,
    addMessage,
  } = useAppStore();

  // Connect socket
  useEffect(() => {
    if (!myProfile) return;

    const socket = io(SOCKET_URL, {
      query: { profileId: myProfile.id },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('new_message', (msg: ChatMessage) => {
      if (msg.chatId === currentChat?.id) {
        addMessage(msg);
      }
      // Update chat list
      loadChats();
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [myProfile?.id]);

  // Load chat list
  const loadChats = useCallback(async () => {
    if (!myProfile) return;
    try {
      const result = await getChats(myProfile.id);
      setChats(result);
    } catch (e) {
      console.error('Failed to load chats:', e);
    }
  }, [myProfile, setChats]);

  // Open chat
  const openChat = useCallback(
    async (otherProfileId: string) => {
      if (!myProfile) return;

      // Find existing chat
      let chat = chats.find(
        (c) =>
          c.participants.includes(myProfile.id) &&
          c.participants.includes(otherProfileId)
      );

      if (!chat) {
        chat = await createChat(myProfile.id, otherProfileId);
      }

      setCurrentChat(chat);

      // Load messages
      const msgs = await getChatMessages(chat.id);
      setMessages(msgs);

      // Join socket room
      socketRef.current?.emit('join_chat', chat.id);
    },
    [myProfile, chats, setCurrentChat, setMessages]
  );

  // Send message
  const sendMessage = useCallback(
    async (text: string) => {
      if (!currentChat || !myProfile) return;

      const msg = await apiSendMessage(currentChat.id, myProfile.id, text);
      addMessage(msg);

      socketRef.current?.emit('send_message', {
        chatId: currentChat.id,
        message: msg,
      });
    },
    [currentChat, myProfile, addMessage]
  );

  return {
    chats,
    currentChat,
    messages,
    loadChats,
    openChat,
    sendMessage,
  };
}