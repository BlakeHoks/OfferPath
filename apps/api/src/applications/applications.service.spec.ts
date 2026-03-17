import { Test, type TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { ApplicationsService } from './applications.service'
import { PrismaService } from '../prisma/prisma.service'
import { AppStatus } from '@prisma/client'

const mockApplication = {
  id: 'app-1',
  userId: 'user-1',
  company: 'Google',
  position: 'Frontend Developer',
  status: AppStatus.SENT,
  link: null,
  notes: null,
  appliedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
}

const mockPrisma = {
  application: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    groupBy: jest.fn(),
  },
}

describe('ApplicationsService', () => {
  let service: ApplicationsService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile()

    service = module.get<ApplicationsService>(ApplicationsService)
    jest.clearAllMocks()
  })

  describe('findAll', () => {
    it('returns applications for the user', async () => {
      mockPrisma.application.findMany.mockResolvedValue([mockApplication])
      const result = await service.findAll('user-1')
      expect(result).toEqual([mockApplication])
      expect(mockPrisma.application.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { appliedAt: 'desc' },
      })
    })
  })

  describe('findOne', () => {
    it('returns application when found', async () => {
      mockPrisma.application.findFirst.mockResolvedValue(mockApplication)
      const result = await service.findOne('app-1', 'user-1')
      expect(result).toEqual(mockApplication)
    })

    it('throws NotFoundException when not found', async () => {
      mockPrisma.application.findFirst.mockResolvedValue(null)
      await expect(service.findOne('app-1', 'user-1')).rejects.toThrow(NotFoundException)
    })
  })

  describe('create', () => {
    it('creates and returns an application', async () => {
      mockPrisma.application.create.mockResolvedValue(mockApplication)
      const dto = { company: 'Google', position: 'Frontend Developer' }
      const result = await service.create('user-1', dto)
      expect(result).toEqual(mockApplication)
      expect(mockPrisma.application.create).toHaveBeenCalledWith({
        data: { ...dto, userId: 'user-1' },
      })
    })
  })

  describe('update', () => {
    it('updates and returns the application', async () => {
      mockPrisma.application.findFirst.mockResolvedValue(mockApplication)
      const updated = { ...mockApplication, status: AppStatus.HR_SCREEN }
      mockPrisma.application.update.mockResolvedValue(updated)
      const result = await service.update('app-1', 'user-1', { status: AppStatus.HR_SCREEN })
      expect(result.status).toBe(AppStatus.HR_SCREEN)
    })
  })

  describe('remove', () => {
    it('deletes the application', async () => {
      mockPrisma.application.findFirst.mockResolvedValue(mockApplication)
      mockPrisma.application.delete.mockResolvedValue(mockApplication)
      await expect(service.remove('app-1', 'user-1')).resolves.toBeDefined()
    })
  })
})
