import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
describe('DashboardController', () => {
  let controller: DashboardController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: DashboardService, useValue: { /* Mock mínimo */ } },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('requiere JWT y rol administrador en todo el dashboard', () => {
    const roles = Reflect.getMetadata(
      ROLES_KEY,
      DashboardController,
    );

    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      DashboardController,
    ) ?? [];

    expect(roles).toEqual(['admin']);
    expect(guards).toContain(JwtAuthGuard);
    expect(guards).toContain(RolesGuard);
  });

  it.each([
    { rol: 'admin', permitido: true },
    { rol: 'cajero', permitido: false },
  ])(
    'RolesGuard valida acceso al dashboard para $rol',
    ({ rol, permitido }) => {
      const guard = new RolesGuard(new Reflector());

      const context = {
        getHandler: () =>
          DashboardController.prototype.obtenerMetricas,
        getClass: () => DashboardController,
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
