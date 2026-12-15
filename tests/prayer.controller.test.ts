/*
 * Bonyan-API – Quran & Azkar API
 * Copyright (c) 2026 BonyanOSS
 * MIT License
 */

import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import Fastify from 'fastify';
import prayerRoutes from '../src/modules/prayer/prayer.route';

describe('Prayer Times Controller', () => {
    const app = Fastify();

    beforeAll(async () => {
        await app.register(prayerRoutes);
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    it('rejects request without coords or city', async () => {
        const res = await app.inject({ method: 'GET', url: '/prayer/times' });
        expect(res.statusCode).toBe(400);
    });

    it('rejects bad date format', async () => {
        const res = await app.inject({ method: 'GET', url: '/prayer/times?date=2026/01/01&latitude=21.4225&longitude=39.8262' });
        expect(res.statusCode).toBe(400);
    });

    it('rejects non-numeric coordinates', async () => {
        const res = await app.inject({ method: 'GET', url: '/prayer/times?latitude=abc&longitude=def' });
        expect(res.statusCode).toBe(400);
    });

    it('uses the requested day in Riyadh after midnight while UTC is still on the previous day', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        try {
            vi.setSystemTime(new Date('2026-10-03T21:30:00Z'));
            const path = '/prayer/times?latitude=21.4225&longitude=39.8262';
            const riyadh = await app.inject(path + '&timezone=Asia/Riyadh');
            const utc = await app.inject(path);
            expect(riyadh.json().data).toMatchObject({ date: '04-10-2026', timezone: 'Asia/Riyadh', apiName: 'local' });
            expect(utc.json().data).toMatchObject({ date: '03-10-2026', timezone: 'UTC', apiName: 'local' });
        } finally {
            vi.useRealTimers();
        }
    });
});
