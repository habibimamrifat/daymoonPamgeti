import { Controller, Post, Body, UseGuards, Req, Param } from '@nestjs/common';
import { DeleteUserDto } from './dto/delete-admin';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Role } from '../user/schemas/user.schema';
import { Roles } from 'src/common/decorator/roles.decorator';
import { SuspendDto } from './dto/suspend.dto';

@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  // DELETE user (soft delete)
  @Post('delete-user')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async Delete(
    @Body() deleteAdminDto: DeleteUserDto,
    @Req() req: { user: AuthUser },
  ) {
    const userId = req.user.userId;
    return await this.adminService.delete(userId, deleteAdminDto);
  }

  // BLOCK user
  @Post('block-user')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async Block(
    @Body() blockAdminDto: DeleteUserDto,
    @Req() req: { user: AuthUser },
  ) {
    const userId = req.user.userId;
    return await this.adminService.block(userId, blockAdminDto);
  }

  // SUSPEND user
  @Post('suspend-user')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async Suspend(
    @Body() suspendDto: SuspendDto,
    @Req() req: { user: AuthUser },
  ) {
    const adminId = req.user.userId;
    return await this.adminService.suspend(adminId, suspendDto);
  }

  // 🔓 UNBLOCK user
  @Post('unblock-user/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async Unblock(@Param('id') userId: string, @Req() req: { user: AuthUser }) {
    const adminId = req.user.userId;
    return await this.adminService.unblock(adminId, userId);
  }

  // ♻️ UNSUSPEND user
  @Post('unsuspend-user/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async Unsuspend(@Param('id') userId: string, @Req() req: { user: AuthUser }) {
    const adminId = req.user.userId;
    return await this.adminService.unsuspend(adminId, userId);
  }

  // 🔄 RESTORE deleted user
  @Post('restore-user/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async UnDelete(@Param('id') userId: string, @Req() req: { user: AuthUser }) {
    const adminId = req.user.userId;
    return await this.adminService.restore(adminId, userId);
  }
}
