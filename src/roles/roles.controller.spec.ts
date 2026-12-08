import { Test, TestingModule } from '@nestjs/testing';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
describe('RolesController', () => {
  let controller: RolesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolesController],
      providers: [
        { provide: RolesService, useValue: { /* Mock mínimo */ } },
      ],
    }).compile();

    controller = module.get<RolesController>(RolesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('requiere JWT y rol administrador en todo el controlador', () => {
    const roles = Reflect.getMetadata(
      ROLES_KEY,
      RolesController,
    );

    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      RolesController,
    ) ?? [];

    expect(roles).toEqual(['admin']);
    expect(guards).toContain(JwtAuthGuard);
    expect(guards).toContain(RolesGuard);
  });

  it.each([
    { rol: 'admin', permitido: true },
    { rol: 'cajero', permitido: false },
  ])(
    'RolesGuard valida acceso al módulo de roles para $rol',
    ({ rol, permitido }) => {
      const guard = new RolesGuard(new Reflector());

      const context = {
        getHandler: () => RolesController.prototype.findAll,
        getClass: () => RolesController,
        switchToHttp: () => ({
          getRequest: () => ({
            user: { id: 1, rol },
          }),
        }),
      } as unknown as ExecutionContext;

      if (permitido) {
        expect(guard.canActivate(context)).toBe(true);
      } else {
        expect(() => guard.canActivate(context)).toThrow(
          ForbiddenException,
        );
      }
    },
  );

});
