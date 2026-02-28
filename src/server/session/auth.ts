import { env } from '#/env';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { useAppSession } from './cookies';
import { isRedirect } from '@tanstack/react-router';

export const login = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({ username: z.string().min(2), password: z.string().min(6) }),
  )
  .handler(async ({ data }) => {
    try {
      const req = await fetch(env.API_BASE_URL + '/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const response = await req.json().catch(() => null);

      if (!req.ok) {
        throw new Error(response?.error?.message ?? 'Invalid credentials. Please try again.');
      }

      const session = await useAppSession();
      await session.update({ token: response.token });
    } catch (e: any) {
      if (isRedirect(e)) throw e;
      if (e instanceof Error) {
        throw e;
      }
      throw new Error('Failed to connect to the server.');
    }

    return { success: true };
  });

export const signup = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({ username: z.string().min(2), password: z.string().min(6) }),
  )
  .handler(async ({ data }) => {
    try {
      const req = await fetch(env.API_BASE_URL + '/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const response = await req.json().catch(() => null);

      if (!req.ok) {
        throw new Error(response?.error?.message ?? 'Something went wrong.');
      }

      const loginReq = await fetch(env.API_BASE_URL + '/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const loginRes = await loginReq.json().catch(() => null);

      if (!loginReq.ok) {
        throw new Error(loginRes?.error?.message ?? 'Account created but failed to log in.');
      }

      const session = await useAppSession();
      await session.update({ token: loginRes.token });
    } catch (e: any) {
      if (isRedirect(e)) throw e;
      if (e instanceof Error) {
        throw e;
      }
      throw new Error('Failed to connect to the server.');
    }

    return { success: true };
  });