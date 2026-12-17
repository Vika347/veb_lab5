// Защита маршрутов и авторизация
import { redirect, error } from '@sveltejs/kit';
import { restoreSession } from '$lib/server/session.js';

export async function handle({ event, resolve }) {
    const path = event.url.pathname;

    // Выход из аккаунта
    if (path === '/logout' && event.request.method === 'POST') {
        return resolve(event);
    }

    // Восстановление пользовательской сессии
    try {
        await restoreSession(event);
    } catch {
        error(503, 'Java-backend недоступен');
    }

    // Публичные страницы
    const publicPage =
        path === '/login' || path === '/register';

    // Защита приватных маршрутов
    if (!event.locals.user && !publicPage) {
        redirect(303, '/login');
    }

    // Авторизованному пользователю не нужны
    // страницы входа и регистрации
    if (event.locals.user && publicPage) {
        redirect(303, '/students');
    }

    // Защита страниц создания и редактирования
    const adminPage =
        path === '/students/new' ||
        /^\/students\/[^/]+\/edit$/.test(path);

    if (adminPage && event.locals.user?.role !== 'ADMIN') {
        error(403, 'Недостаточно прав');
    }

    // Продолжаем обработку запроса
    const response = await resolve(event);

    // Запрещаем HTTP-кеширование персональных данных
    response.headers.set('Cache-Control', 'private, no-store');

    return response;
}