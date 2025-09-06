import { NextResponse } from 'next/server';
import { AccessToken, type AccessTokenOptions, type VideoGrant } from 'livekit-server-sdk';
import { envVars } from '@/configs/env';

// NOTE: you are expected to define the following environment variables in `.env.local`:
// const API_KEY = process.env.LIVEKIT_API_KEY;
// const API_SECRET = process.env.LIVEKIT_API_SECRET;
// const LIVEKIT_URL = process.env.LIVEKIT_URL;

// don't cache the results
export const revalidate = 0;

export type ConnectionDetails = {
  serverUrl: string;
  roomName: string;
  participantName: string;
  participantToken: string;
};

export async function GET() {
  try {
    if (envVars.LIVEKIT_URL === undefined) {
      throw new Error('LIVEKIT_URL is not defined');
    }
    if (envVars.LIVEKIT_API_KEY === undefined) {
      throw new Error('LIVEKIT_API_KEY is not defined');
    }
    if (envVars.LIVEKIT_API_SECRET === undefined) {
      throw new Error('LIVEKIT_API_SECRET is not defined');
    }

    // Generate participant token
    const participantName = 'user';
    const participantIdentity = `voice_assistant_user_${Math.floor(Math.random() * 10_000)}`;
    const roomName = `voice_assistant_room_${Math.floor(Math.random() * 10_000)}`;
    const participantToken = await createParticipantToken(
      { identity: participantIdentity, name: participantName },
      roomName
    );

    // Return connection details
    const data: ConnectionDetails = {
      serverUrl: envVars.LIVEKIT_URL,
      roomName,
      participantToken: participantToken,
      participantName,
    };
    const headers = new Headers({
      'Cache-Control': 'no-store',
    });

    console.log({ data });
    return NextResponse.json(data, { headers });
  } catch (error) {
    if (error instanceof Error) {
      console.error(error);
      return new NextResponse(error.message, { status: 500 });
    }
  }
}

async function createParticipantToken(userInfo: AccessTokenOptions, roomName: string) {
  // if(!envVars.LIVEKIT_API_KEY || !envVars.LIVEKIT_API_SECRET){
  //   throw new Error('LIVEKIT_API_KEY or LIVEKIT_API_SECRET is not defined');
  // }
  const at = new AccessToken(
    envVars.LIVEKIT_API_KEY as string,
    envVars.LIVEKIT_API_SECRET as string,
    {
      ...userInfo,
      ttl: '15m',
    }
  );
  const grant: VideoGrant = {
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  };
  at.addGrant(grant);
  const token = await at.toJwt();
  return token;
}
