/*
 * Bonyan-API – Quran & Azkar API
 * Copyright (c) 2026 BonyanOSS
 * MIT License
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify from 'fastify';
import hijriRoutes from '../src/modules/hijri/hijri.route';

describe('Hijri Controller', () => {
    const app = Fastify();

    beforeAll(async () => {
        await app.register(hijriRoutes);
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    it('rejects bad gregorian date format', async () => {
        const res = await app.inject({ method: 'GET', url: '/hijri/from-gregorian?date=2026/05/06' });
        expect(res.statusCode).toBe(400);
    });

    it('requires a date for hijri-to-gregorian', async () => {
        const res = await app.inject({ method: 'GET', url: '/hijri/to-gregorian' });
        expect(res.statusCode).toBe(400);
    });

    it('rejects day 30 of a 29-day month in Umm al-Qura', async () => {
        const res = await app.inject('/hijri/to-gregorian?date=30-09-1446');
        expect(res.statusCode).toBe(400);
        expect(res.json().error.code).toBe('BAD_REQUEST');
    });

    it('returns today from the local calendar when offline', async () => {
        const res = await app.inject({ method: 'GET', url: '/hijri/today' });
        expect(res.statusCode).toBe(200);
        expect(res.json().data).toMatchObject({ calendar: 'islamic-umalqura', apiName: 'local' });
    });
});
