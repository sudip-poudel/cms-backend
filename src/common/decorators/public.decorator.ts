import { SetMetadata } from '@nestjs/common';
import { IS_PUBLIC } from '../constants/constants';

export function IsPublic() {
  return SetMetadata(IS_PUBLIC, true);
}
