<!-- Профиль пользователя -->
<script>
    export let data;
</script>

<h1>👤 Профиль</h1>

<div class="profile-card">
    <p>Логин: {data.user.username}</p>
    <p>Email: {data.user.email}</p>
    <p>Роль: {data.user.role}</p>
</div>