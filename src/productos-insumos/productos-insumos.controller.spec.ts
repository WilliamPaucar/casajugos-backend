import { Test, TestingModule } from '@nestjs/testing';
import { ProductoInsumoController } from './productos-insumos.controller';
import { ProductoInsumoService } from './productos-insumos.service';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
describe('ProductoInsumoController', () => {
  let controller: ProductoInsumoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductoInsumoController],
      providers: [
        { provide: ProductoInsumoService, useValue: { /* Mock mínimo */ } },
      ],
    }).compile();

    controller = module.get<ProductoInsumoController>(ProductoInsumoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });


  it.each(['create', 'update', 'remove'] as const)(
    '%s requiere JWT y rol administrador',
    (metodo) => {
      const handler = ProductoInsumoController.prototype[metodo];

      const roles = Reflect.getMetadata(ROLES_KEY, handler);
      const guards = Reflect.getMetadata(
        GUARDS_METADATA,
        handler,
      ) ?? [];

      expect(roles).toEqual(['admin']);
      expect(guards).toContain(JwtAuthGuard);
      expect(guards).toContain(RolesGuard);
    },
  );

  it.each([
    { rol: 'admin', permitido: true },
    { rol: 'cajero', permitido: false },
  ])(
    'RolesGuard valida acceso a recetas para $rol',
    ({ rol, permitido }) => {
      const guard = new RolesGuard(new Reflector());

      const context = {
        getHandler: () => ProductoInsumoController.prototype.create,
        getClass: () => ProductoInsumoController,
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
