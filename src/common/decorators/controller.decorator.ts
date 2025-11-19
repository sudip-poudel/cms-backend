import { applyDecorators, Controller } from '@nestjs/common';

export function ControllerAdmin(path: string) {
  return applyDecorators(Controller(`admin/${path}`));
}

export function ControllerStaff(path: string) {
  return applyDecorators(Controller(`staff/${path}`));
}

export function ControllerManager(path: string) {
  return applyDecorators(Controller(`manager/${path}`));
}
