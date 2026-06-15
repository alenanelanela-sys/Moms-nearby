// server.ts — Backend reference (Node.js + Express + Socket.IO)
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});

app.use(cors());
app.use(express.json());

// ============ In-memory storage (replace with DB) ============

const profiles: Map<string, any> = new Map();
const profilesByVkId: Map<number, string> = new Map();
const chats: Map<string, any> = new Map();
const messages: Map<string, any[]> = new Map();
const donations: Map<string, any> = new Map();

// ============ VK Launch Params Validation ============

function validateVKParams(launchParams: string): boolean {
  // In production, validate VK launch params signature
  // https://dev.vk.com/mini-apps/development/launch-params-sign
  return true; // Simplified
}

// ============ Helpers ============

function uuid(): string {
  return crypto.randomUUID();
}

function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function differenceInMonths(date1: Date, date2: Date): number {
  return (
    (date1.getFullYear() - date2.getFullYear()) * 12 +
    (date1.getMonth() - date2.getMonth())
  );
}

// ============ Profile Routes ============

app.get('/api/profiles/:vkId', (req, res) => {
  const vkId = parseInt(req.params.vkId);
  const profileId = profilesByVkId.get(vkId);
  if (!profileId) return res.status(404).json({ message: 'Not found' });
  const profile = profiles.get(profileId);
  if (!profile) return res.status(404).json({ message: 'Not found' });
  res.json(profile);
});

app.post('/api/profiles', (req, res) => {
  const id = uuid();
  const babies = (req.body.babies || []).map((b: any) => ({
    ...b,
    id: uuid(),
  }));

  const profile = {
    id,
    vkId: req.body.vkId,
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    avatar: req.body.avatar,
    bio: req.body.bio || '',
    latitude: req.body.latitude,
    longitude: req.body.longitude,
    cityName: req.body.cityName || '',
    interests: req.body.interests || [],
    babies,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  profiles.set(id, profile);
  profilesByVkId.set(req.body.vkId, id);
  res.status(201).json(profile);
});

app.patch('/api/profiles/:id', (req, res) => {
  const profile = profiles.get(req.params.id);
  if (!profile) return res.status(404).json({ message: 'Not found' });
  Object.assign(profile, req.body);
  profiles.set(req.params.id, profile);
  res.json(profile);
});

app.put('/api/profiles/:id/location', (req, res) => {
  const profile = profiles.get(req.params.id);
  if (!profile) return res.status(404).json({ message: 'Not found' });
  profile.latitude = req.body.latitude;
  profile.longitude = req.body.longitude;
  profiles.set(req.params.id, profile);
  res.json({ ok: true });
});

// ============ Search ============

app.post('/api/search', (req, res) => {
  const { latitude, longitude, maxDistanceKm, interests, babyAgeMinMonths, babyAgeMaxMonths } =
    req.body;

  const results: any[] = [];
  const now = new Date();

  profiles.forEach((profile) => {
    const dist = haversineDistance(
      latitude, longitude,
      profile.latitude, profile.longitude
    );

    if (dist > (maxDistanceKm || 50)) return;

    // Filter by baby age
    if (babyAgeMinMonths !== undefined || babyAgeMaxMonths !== undefined) {
      const hasMatchingBaby = profile.babies.some((baby: any) => {
        const ageMonths = differenceInMonths(now, new Date(baby.birthDate));
        return (
          ageMonths >= (babyAgeMinMonths || 0) &&
          ageMonths <= (babyAgeMaxMonths || 120)
        );
      });
      if (!hasMatchingBaby && profile.babies.length > 0) return;
    }

    // Filter by interests
    if (interests && interests.length > 0) {
      const hasCommon = interests.some((i: string) =>
        profile.interests.includes(i)
      );
      if (!hasCommon) return;
    }

    results.push({
      ...profile,
      distanceKm: Math.round(dist * 10) / 10,
    });
  });

  results.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));

  res.json(results);
});

// ============ Chats ============

app.get('/api/chats', (req, res) => {
  const profileId = req.query.profileId as string;
  const userChats: any[] = [];

  chats.forEach((chat) => {
    if (chat.participants.includes(profileId)) {
      const chatMessages = messages.get(chat.id) || [];
      const lastMessage = chatMessages[chatMessages.length - 1] || null;
      userChats.push({
        ...chat,
        lastMessage,
        unreadCount: chatMessages.filter(
          (m: any) => m.senderId !== profileId && !m.isRead
        ).length,
      });
    }
  });

  userChats.sort((a, b) => {
    const aTime = a.lastMessage?.timestamp || a.createdAt;
    const bTime = b.lastMessage?.timestamp || b.createdAt;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });

  res.json(userChats);
});

app.post('/api/chats', (req, res) => {
  const { participants } = req.body;

  // Check if chat already exists
  let existingChat: any = null;
  chats.forEach((chat) => {
    if (
      chat.participants.length === participants.length &&
      participants.every((p: string) => chat.participants.includes(p))
    ) {
      existingChat = chat;
    }
  });

  if (existingChat) {
    return res.json(existingChat);
  }

  const chat = {
    id: uuid(),
    participants,
    createdAt: new Date().toISOString(),
    unreadCount: 0,
  };

  chats.set(chat.id, chat);
  messages.set(chat.id, []);
  res.status(201).json(chat);
});

app.get('/api/chats/:chatId/messages', (req, res) => {
  const chatMessages = messages.get(req.params.chatId) || [];
  const page = parseInt(req.query.page as string) || 1;
  const perPage = 50;
  const start = Math.max(0, chatMessages.length - page * perPage);
  const end = chatMessages.length - (page - 1) * perPage;
  res.json(chatMessages.slice(start, end));
});

app.post('/api/chats/:chatId/messages', (req, res) => {
  const msg = {
    id: uuid(),
    chatId: req.params.chatId,
    senderId: req.body.senderId,
    text: req.body.text,
    timestamp: new Date().toISOString(),
    isRead: false,
    type: req.body.type || 'text',
  };

  const chatMessages = messages.get(req.params.chatId) || [];
  chatMessages.push(msg);
  messages.set(req.params.chatId, chatMessages);

  // Emit to socket room
  io.to(`chat_${req.params.chatId}`).emit('new_message', msg);

  res.status(201).json(msg);
});

// ============ Donations ============

app.post('/api/donations', (req, res) => {
  const donation = {
    id: uuid(),
    recipientId: req.body.recipientId,
    amount: req.body.amount,
    currency: req.body.currency,
    message: req.body.message || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  donations.set(donation.id, donation);
  res.status(201).json({ id: donation.id });
});

app.post('/api/donations/:id/confirm', (req, res) => {
  const donation = donations.get(req.params.id);
  if (!donation) return res.status(404).json({ message: 'Not found' });
  donation.status = 'confirmed';
  donation.paymentData = req.body;
  donations.set(req.params.id, donation);
  res.json({ ok: true });
});

// ============ Socket.IO ============

const videoRooms: Map<string, Set<string>> = new Map();

io.on('connection', (socket) => {
  const profileId = socket.handshake.query.profileId as string;
  console.log(`Socket connected: ${profileId}`);

  // Update online status
  if (profileId) {
    const profile = profiles.get(profileId);
    if (profile) {
      profile.isOnline = true;
      profile.lastSeen = new Date().toISOString();
    }
  }

  // Text chat rooms
  socket.on('join_chat', (chatId: string) => {
    socket.join(`chat_${chatId}`);
  });

  socket.on('send_message', ({ chatId, message }) => {
    socket.to(`chat_${chatId}`).emit('new_message', message);
  });

  // Video chat signaling
  socket.on('join_video_room', (room: string) => {
    if (!videoRooms.has(room)) {
      videoRooms.set(room, new Set());
    }

    const roomMembers = videoRooms.get(room)!;
    roomMembers.add(socket.id);
    socket.join(`video_${room}`);

    if (roomMembers.size === 2) {
      // Both parties connected
      const members = Array.from(roomMembers);
      io.to(members[0]).emit('video_room_ready', { initiator: true });
      io.to(members[1]).emit('video_room_ready', { initiator: false });
    }
  });

  socket.on('video_signal', ({ room, signal }) => {
    socket.to(`video_${room}`).emit('video_signal', { signal });
  });

  socket.on('leave_video_room', (room: string) => {
    const roomMembers = videoRooms.get(room);
    if (roomMembers) {
      roomMembers.delete(socket.id);
      socket.to(`video_${room}`).emit('video_partner_left');
      if (roomMembers.size === 0) {
        videoRooms.delete(room);
      }
    }
    socket.leave(`video_${room}`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    if (profileId) {
      const profile = profiles.get(profileId);
      if (profile) {
        profile.isOnline = false;
        profile.lastSeen = new Date().toISOString();
      }
    }

    // Clean up video rooms
    videoRooms.forEach((members, room) => {
      if (members.has(socket.id)) {
        members.delete(socket.id);
        socket.to(`video_${room}`).emit('video_partner_left');
        if (members.size === 0) {
          videoRooms.delete(room);
        }
      }
    });

    console.log(`Socket disconnected: ${profileId}`);
  });
});

// ============ Start ============

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});