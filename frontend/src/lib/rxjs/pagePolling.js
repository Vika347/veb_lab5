import { interval, filter, exhaustMap, defer, catchError, EMPTY } from 'rxjs';
import { invalidate } from '$app/navigation';

// Фоновое обновление данных страницы
export function startPolling(resource, canRefresh = () => true) {
    const subscription = interval(5000).pipe(

        // Не обновляем скрытую вкладку или занятую страницу
        filter(() => !document.hidden && canRefresh()),

        // Не запускаем новый запрос, пока предыдущий не завершился
        exhaustMap(() =>
            defer(() => invalidate(resource)).pipe(
                catchError(err => {
                    console.error('Ошибка polling:', err);
                    return EMPTY;
                })
            )
        )

    ).subscribe();

    // Остановка polling
    return () => subscription.unsubscribe();
}