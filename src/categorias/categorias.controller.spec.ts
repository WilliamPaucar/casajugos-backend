import { Test, TestingModule } from '@nestjs/testing';
import { CategoriasController } from './categorias.controller';
import { CategoriasService } from './categorias.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
describe('CategoriasController', () => {
  let controller: CategoriasController;

  const mockCategoriasService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        controllers: [CategoriasController],
        providers: [
          {
            provide: CategoriasService,
            useValue: mockCategoriasService,
          },
        ],
      }).compile();

    controller = module.get<CategoriasController>(
      CategoriasController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it.each([
    'create',
    'update',
    'remove',
  ] as const)(
    '%s requiere JWT y rol administrador',
    (metodo) => {
      const handler = CategoriasController.prototype[metodo];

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
    'RolesGuard valida acceso a categorías para $rol',
    ({ rol, permitido }) => {
      const guard = new RolesGuard(new Reflector());

      const context = {
        getHandler: () => CategoriasController.prototype.create,
        getClass: () => CategoriasController,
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