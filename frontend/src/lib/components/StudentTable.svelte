<script>
    import { enhance } from '$app/forms';

    export let students = [];
    export let isAdmin = false;
    export let deleting = false;

    export let onView = () => {};
    export let onEdit = () => {};

    // Обработка отправки формы удаления
    export let onDelete;

    function confirmDelete(student) {
        return (submission) => {
            if (deleting) {
                submission.cancel();
                return;
            }

            const confirmed = confirm(
                `Удалить студента ${student.fullName}?`
            );

            if (!confirmed) {
                submission.cancel();
                return;
            }

            return onDelete(submission);
        };
    }
</script>

<div class="table-wrapper">
    <table class="student-table">
        <thead>
            <tr>
                <th>ID</th>
                <th>ФИО</th>
                <th>Группа</th>
                <th>ИСУ</th>
                <th>Общ.</th>
                <th>Комната</th>
                <th>Иностр.</th>
                <th>Действия</th>
            </tr>
        </thead>

        <tbody>
            {#each students as student (student.id)}
                <tr>
                    <td>{student.id}</td>
                    <td>{student.fullName}</td>
                    <td>{student.group}</td>
                    <td>{student.isuId}</td>
                    <td>{student.dormNumber}</td>
                    <td>{student.roomNumber}</td>
                    <td>{student.isForeigner ? 'Да' : 'Нет'}</td>

                    <td>
                        <div class="actions">
                            <button
                                type="button"
                                class="btn btn--small"
                                on:click={() => onView(student.id)}
                            >
                                Посмотреть
                            </button>

                            {#if isAdmin}
                                <button
                                    type="button"
                                    class="btn btn--small"
                                    on:click={() => onEdit(student.id)}
                                >
                                    Изменить
                                </button>

                                <form
                                    method="POST"
                                    action="/students?/delete"
                                    use:enhance={confirmDelete(student)}
                                >
                                    <input
                                        type="hidden"
                                        name="id"
                                        value={student.id}
                                    />

                                    <button
                                        type="submit"
                                        class="btn btn--danger btn--small"
                                        disabled={deleting}
                                    >
                                        Удалить
                                    </button>
                                </form>
                            {/if}
                        </div>
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>