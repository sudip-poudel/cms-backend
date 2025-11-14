import { applyDecorators, Controller } from '@nestjs/common';

export function AdminController(path: string) {
  return applyDecorators(Controller(`admin/${path}`));
}

export function StaffController(path: string) {
  return applyDecorators(Controller(`staff/${path}`));
}

export function ManagerController(path: string) {
  return applyDecorators(Controller(`manager/${path}`));
}
