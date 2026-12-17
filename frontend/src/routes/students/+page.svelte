<!-- Список студентов -->
<script>
    import { Subject, debounceTime } from 'rxjs';
    import { onMount } from 'svelte';
    import { goto, invalidate } from '$app/navigation';
    import { navigating } from '$app/stores';
    import { applyAction } from '$app/forms';

    import { startPolling } from '$lib/rxjs/pagePolling.js';

    import StudentTable from '$lib/components/StudentTable.svelte';
    import StudentFilters from '$lib/components/StudentFilters.svelte';
    import Pagination from '$lib/components/Pagination.svelte';
    import LoadingSpinner from '$lib/components/LoadingSpinner.svelte';

    export let data;

    // Реактивные данные страницы
    $: isAdmin = data.user?.role === 'ADMIN';
    $: students = data.students;
    $: hasNext = data.hasNext;

    // Состояние загрузки при навигации
    $: loading = $navigating?.to?.url.pathname === '/students';

    // Состояние страницы
    let deleting = false;
    let searchPending = false;
    let error = '';

    // Параметры страницы
    let page = 1;
    let size = 10;
    let filters = {};

    // Синхронизация параметров только при их изменении
    $: paramsKey = JSON.stringify(data.params);
    $: syncParams(paramsKey);

    function syncParams(key) {
        // Не сбрасываем фильтры во время ввода
        if (searchPending) return;

        const params = JSON.parse(key);

        page = params.page;
        size = params.size;

        filters = {
            search: params.search,
            group: params.group,
            dormNumber: params.dormNumber,
            id: params.id,
            isuId: params.isuId,
            roomNumber: params.roomNumber,
            settlementDate: params.settlementDate,
            isForeigner: params.isForeigner,
            notes: params.notes,
            sortBy: params.sortBy,
            sortOrder: params.sortOrder
        };
    }

    // RxJS используется для задержки поиска
    const searchSubject = new Subject();

    // Формируем URL из текущих параметров
    function getStudentsUrl() {
        const params = new URLSearchParams();

        for (const [key, value] of Object.entries({
            ...filters,
            page,
            size
        })) {
            if (value !== '' && value != null) {
                params.set(key, String(value));
            }
        }

        return `/students?${params.toString()}`;
    }

    // Загрузка данных через навигацию SvelteKit
    async function loadStudents() {
        error = '';

        try {
            await goto(getStudentsUrl(), {
                noScroll: true,
                keepFocus: true
            });
        } catch (err) {
            error = err.message || 'Не удалось загрузить студентов';
        }
    }

    // Изменение фильтров
    function changeFilters(newFilters) {
        filters = newFilters;
        page = 1;

        searchPending = true;
        searchSubject.next();
    }

    // Сброс всех фильтров
    function resetFilters() {
        filters = {
            search: '',
            group: '',
            dormNumber: '',
            id: '',
            isuId: '',
            roomNumber: '',
            settlementDate: '',
            isForeigner: '',
            notes: '',
            sortBy: 'id',
            sortOrder: 'asc'
        };

        page = 1;
        searchPending = false;

        loadStudents();
    }

    // Переход на другую страницу
    function changePage(newPage) {
        page = newPage;
        searchPending = false;

        loadStudents();
    }

    // Изменение количества записей
    function changeSize(newSize) {
        size = newSize;
        page = 1;
        searchPending = false;

        loadStudents();
    }

    // Просмотр студента
    function viewStudent(id) {
        goto(`/students/${id}`);
    }

    // Редактирование студента
    function editStudent(id) {
        if (isAdmin) {
            goto(`/students/${id}/edit`);
        }
    }

    // Добавление студента
    function addStudent() {
        if (isAdmin) {
            goto('/students/new');
        }
    }

    // Обработка удаления студента через Form Action
    function removeStudent({ cancel }) {
        if (!isAdmin || deleting) {
            cancel();
            return;
        }

        deleting = true;
        error = '';

        return async ({ result }) => {
            try {
                if (result.type === 'success') {

                    // Если удалили последнего студента на странице,
                    // переходим на предыдущую страницу
                    if (students.length === 1 && page > 1) {
                        page--;
                        await loadStudents();
                    } else {
                        await invalidate('app:students');
                    }

                } else if (result.type === 'failure') {
                    error = result.data?.message ||
                        'Не удалось удалить студента';

                } else {
                    await applyAction(result);
                }

            } catch (err) {
                error = err.message ||
                    'Не удалось обработать результат удаления';

            } finally {
                deleting = false;
            }
        };
    }

    // Подключаем реактивный поиск и polling
    onMount(() => {

        // Задержка поиска на 400 мс
        const searchSubscription = searchSubject.pipe(
            debounceTime(400)
        ).subscribe(() => {
            if (!searchPending) return;

            searchPending = false;
            loadStudents();
        });

        // Фоновое обновление списка каждые 5 секунд
        const stopPolling = startPolling(
            'app:students',
            () => !deleting && !searchPending && !$navigating
        );

        // Освобождаем ресурсы при закрытии страницы
        return () => {
            stopPolling();
            searchSubscription.unsubscribe();
            searchSubject.complete();
        };
    });
</script>

<!-- Заголовок страницы -->
<div class="view__header">
    <h1>📋 Список студентов</h1>

    {#if isAdmin}
        <button
            type="button"
            class="btn btn--primary"
            on:click={addStudent}
        >
            ➕ Добавить студента
        </button>
    {/if}
</div>

<!-- Фильтры и поиск -->
<StudentFilters
    {filters}
    onChange={changeFilters}
    onReset={resetFilters}
/>

<!-- Ошибки сервера -->
{#if error}
    <div class="error-message" role="alert">
        {error}
    </div>
{/if}

<!-- Загрузка -->
{#if loading || deleting}
    <LoadingSpinner
        message={deleting
            ? 'Удаление студента...'
            : 'Загрузка студентов...'}
    />
{/if}

<!-- Результаты -->
{#if !loading}
    {#if students.length > 0}
        <div class="filters__summary">
            Показано студентов: {students.length}
        </div>

        <StudentTable
            {students}
            {isAdmin}
            {deleting}
            onView={viewStudent}
            onEdit={editStudent}
            onDelete={removeStudent}
        />

    {:else if !error}
        <div class="empty-state">
            <p>😺 Студенты не найдены</p>
        </div>
    {/if}

    <!-- Пагинация -->
    {#if !error}
        <Pagination
            {page}
            {size}
            count={students.length}
            {hasNext}
            loading={loading || deleting}
            onPageChange={changePage}
            onSizeChange={changeSize}
        />
    {/if}
{/if}