import type { Schemas } from './api/client';
import { t } from './i18n/index.svelte';
import type { Permission } from './session.svelte';

export type Role = Schemas['Role'];

export const roles = (): Record<Role, { label: string; hint: string }> => ({
	ADMIN: { label: t('Administrador'), hint: t('Puede hacer todo en la organización.') },
	MANAGER: { label: t('Encargado'), hint: t('Gestiona proyectos y tareas.') },
	USER: { label: t('Miembro'), hint: t('Trabaja en las tareas.') },
	VIEWER: { label: t('Lector'), hint: t('Solo mira proyectos y tareas.') }
});

/** Los que tiene sentido sumar a un rol que no los trae. */
export const extraPermissions = (): [Permission, string][] => [
	['project:create', t('Crear proyectos')],
	['project:update', t('Editar proyectos')],
	['project:delete', t('Eliminar proyectos')],
	['task:create', t('Crear tareas')],
	['task:update', t('Editar tareas')],
	['task:delete', t('Eliminar tareas')],
	['comment:create', t('Comentar')],
	['report:read', t('Ver reportes')],
	['membership:read', t('Ver personas')],
	['membership:manage', t('Gestionar personas')],
	['tenant:update', t('Editar la organización')],
	['audit:read', t('Ver auditoría')],
	['integration:manage', t('Gestionar integraciones')],
	['web:read', t('Ver la web pública')],
	['web:write', t('Editar la web pública')],
	['web:moderate', t('Moderar comentarios')]
];
