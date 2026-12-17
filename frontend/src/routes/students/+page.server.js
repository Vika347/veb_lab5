// Серверная загрузка и изменение списка студентов
import { error, fail } from '@sveltejs/kit';
import {
    getStudentPage,
    deleteStudent
} from '$lib/server/studentsApi.js';

// Загрузка списка студентов
export async function load({ locals, depends, url }) {
    depends('app:students');

    const params = {
        search: url.searchParams.get('search') || '',
        group: url.searchParams.get('group') || '',
        dormNumber: url.searchParams.get('dormNumber') || '',

        id: url.searchParams.get('id') || '',
        isuId: url.searchParams.get('isuId') || '',
        roomNumber: url.searchParams.get('roomNumber') || '',
        settlementDate: url.searchParams.get('settlementDate') || '',
        isForeigner: url.searchParams.get('isForeigner') || '',
        notes: url.searchParams.get('notes') || '',

        sortBy: url.searchParams.get('sortBy') || 'id',
        sortOrder: url.searchParams.get('sortOrder') || 'asc',
        page: Number(url.searchParams.get('page') || 1),
        size: Number(url.searchParams.get('size') || 10)
    };

    try {
        const result = await getStudentPage(params, locals);

        return {
            ...result,
            params
        };
    } catch (err) {
        error(err.status || 503, err.message);
    }
}

// Серверные действия страницы
export const actions = {
    delete: async ({ request, locals, url }) => {

        // Проверка источника запроса
        if (request.headers.get('origin') !== url.origin) {
            return fail(403, {
                message: 'Недопустимый источник запроса'
            });
        }

        // Проверка авторизации
        if (!locals.user) {
            return fail(401, {
                message: 'Необходима авторизация'
            });
        }

        // Проверка прав администратора
        if (locals.user.role !== 'ADMIN') {
            return fail(403, {
                message: 'Недостаточно прав'
            });
        }

        // Получение ID студента из формы
        const formData = await request.formData();
        const id = Number(formData.get('id'));

        // Валидация ID
        if (!Number.isSafeInteger(id) || id <= 0) {
            return fail(400, {
                message: 'Некорректный ID студента'
            });
        }

        try {
            await deleteStudent(id, locals);

            return { success: true };

        } catch (err) {
            return fail(err.status || 503, {
                message: err.message || 'Не удалось удалить студента'
            });
        }
    }
};