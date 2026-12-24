import { ADMIN_PERMISSIONS, type AdminPermission } from '@repo/db/constants';
import { CheckboxInput } from '@repo/ui';

import { ADMIN_PERMISSION_LABELS } from '@/lib/constants';
import type { RolePermissions } from '@/lib/schema/role-permissions';

const EDITABLE_ROLES = ['admin', 'manager'] as const;

type RolePermissionTableProps = {
  value: RolePermissions;
  disabled: boolean;
  onToggle: (role: keyof RolePermissions, permission: AdminPermission, checked: boolean) => void;
};

export const RolePermissionTable = ({ value, disabled, onToggle }: RolePermissionTableProps) => (
  <div className="overflow-hidden rounded-md border-1 border-border-default">
    <table className="w-full table-fixed text-left text-14 text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="px-20 py-12">권한</th>
          <th className="w-180 px-12 py-12 text-center">super_admin</th>
          <th className="w-180 px-12 py-12 text-center">admin</th>
          <th className="w-180 px-12 py-12 text-center">manager</th>
        </tr>
      </thead>
      <tbody>
        {ADMIN_PERMISSIONS.map((permission) => {
          const label = ADMIN_PERMISSION_LABELS[permission];
          return (
            <tr key={permission} className="h-44 border-t border-border-divider">
              <th scope="row" className="px-20 font-normal">
                {label}
              </th>
              <td>
                <div className="flex justify-center">
                  <CheckboxInput aria-label={`super_admin ${label}`} checked readOnly disabled />
                </div>
              </td>
              {EDITABLE_ROLES.map((role) => (
                <td key={role}>
                  <div className="flex justify-center">
                    <CheckboxInput
                      aria-label={`${role} ${label}`}
                      checked={value[role].includes(permission)}
                      onChange={(event) => onToggle(role, permission, event.target.checked)}
                      disabled={disabled}
                    />
                  </div>
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
