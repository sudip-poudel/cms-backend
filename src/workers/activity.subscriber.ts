import { Activity, Job, Site, User } from '@/entities';
import { Customer } from '@/entities/customer.entity';
import { IncidentReport } from '@/entities/incident.entity';
import { Manager } from '@/entities/manager.entity';
import { Cleaner } from '@/entities/cleaner.entity';
import { CustomerUser } from '@/entities/customerUser.entity';
import { EntityPatcherService } from '@/common/entityPatcher.service';
import { ConnectionService } from '@/connection.service';
import { JobCreatedEvent } from '@/modules/event/payloads/jobCreated.event';
import { JobUpdatedEvent } from '@/modules/event/payloads/jobUpdated.event';
import { JobAssignedEvent } from '@/modules/event/payloads/jobAssigned.event';
import { JobDeletedEvent } from '@/modules/event/payloads/jobDeleted.event';
import { CustomerCreatedEvent } from '@/modules/event/payloads/customerCreated.event';
import { CustomerUpdatedEvent } from '@/modules/event/payloads/customerUpdated.event';
import { CustomerDeletedEvent } from '@/modules/event/payloads/customerDeleted.event';
import { SiteCreatedEvent } from '@/modules/event/payloads/siteCreated.event';
import { SiteUpdatedEvent } from '@/modules/event/payloads/siteUpdated.event';
import { SiteDeletedEvent } from '@/modules/event/payloads/siteDeleted.event';
import { IncidentCreatedEvent } from '@/modules/event/payloads/incidentCreated.event';
import { IncidentUpdatedEvent } from '@/modules/event/payloads/incidentUpdated.event';
import { IncidentDeletedEvent } from '@/modules/event/payloads/incidentDeleted.event';
import { ManagerCreatedEvent } from '@/modules/event/payloads/managerCreated.event';
import { ManagerUpdatedEvent } from '@/modules/event/payloads/managerUpdated.event';
import { ManagerDeletedEvent } from '@/modules/event/payloads/managerDeleted.event';
import { CleanerCreatedEvent } from '@/modules/event/payloads/cleanerCreated.event';
import { CleanerUpdatedEvent } from '@/modules/event/payloads/cleanerUpdated.event';
import { CleanerDeletedEvent } from '@/modules/event/payloads/cleanerDeleted.event';
import { CustomerUserCreatedEvent } from '@/modules/event/payloads/customerUserCreated.event';
import { CustomerUserUpdatedEvent } from '@/modules/event/payloads/customerUserUpdated.event';
import { CustomerUserDeletedEvent } from '@/modules/event/payloads/customerUserDeleted.event';
import { UserDeletedEvent } from '@/modules/event/payloads/userDeleted.event';
import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ActivitySubscriber {
  constructor(
    private readonly connection: ConnectionService,
    private readonly mailerService: MailerService,
    private readonly entityPatcher: EntityPatcherService,
  ) {}

  // ─── Job Events ──────────────────────────────────────────────

  async onJobCreated(payload: JobCreatedEvent) {
    const em = this.connection.db();
    const jobId = payload.jobId;
    const userId = payload.userId;

    const job = await em.getRepository(Job).findOne(
      { id: jobId },
      {
        populate: ['site.customer'],
      },
    );

    if (!job) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'jobCreated'>, {
      title: 'Job Created',
      type: 'jobCreated',
      diff: [],
      description: `${user.fullName} created job ${job.title}.`,
      user: user.id,
      customer: job.site?.$.customer.id,
      job: job.id,
      site: job.site?.id ?? null,
      incident: null,
    });

    await em.flush();
  }

  async onJobUpdated(payload: JobUpdatedEvent) {
    const em = this.connection.db();
    const jobId = payload.jobId;
    const userId = payload.userId;
    const diff = payload.diff;

    const job = await em.getRepository(Job).findOne(
      { id: jobId },
      {
        populate: ['site.customer'],
      },
    );

    if (!job) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(Job, diff);

    em.create(Activity<'jobUpdated'>, {
      title: 'Job Updated',
      type: 'jobUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated job ${job.title} changed ${diffText}.`,
      user: user.id,
      customer: job.site?.$.customer.id,
      job: job.id,
      site: job.site?.id ?? null,
      incident: null,
    });

    await em.flush();
  }

  async onJobAssigned(payload: JobAssignedEvent) {
    const em = this.connection.db();
    const jobId = payload.jobId;
    const userId = payload.userId;
    const fromUserId = payload.fromUserId;
    const toUserId = payload.toUserId;

    const job = await em.getRepository(Job).findOne(
      { id: jobId },
      {
        populate: ['site.customer'],
      },
    );

    if (!job) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const fromUser = await em.getRepository(User).findOne(
      { id: fromUserId },
      {
        fields: ['id', 'fullName', 'email'],
      },
    );

    const toUser = await em.getRepository(User).findOne(
      { id: toUserId },
      {
        fields: ['id', 'fullName', 'email'],
      },
    );

    if (!toUser) {
      return;
    }

    em.create(Activity<'jobAssigned'>, {
      title: 'Job Assigned',
      type: 'jobAssigned',
      diff: [],
      description: `${user.fullName} assigned job ${job.title} to ${toUser.fullName} ${
        fromUser ? `removing ${fromUser.fullName}` : ''
      }.`,
      user: user.id,
      customer: job.site?.$.customer.id,
      job: job.id,
      site: job.site?.id ?? null,
      incident: null,
    });

    await em.flush();

    // Send email to the newly assigned user
    void this.mailerService.sendMail({
      to: toUser.email,
      subject: `Job Assigned: ${job.title}`,
      text: `Hi ${toUser.fullName},\n\nYou have been assigned to the job "${job.title}" by ${user.fullName}.\n\nPlease check your dashboard for more details.`,
    });

    // Send email to the previously assigned user (dis-assigned)
    if (fromUser) {
      void this.mailerService.sendMail({
        to: fromUser.email,
        subject: `Job Unassigned: ${job.title}`,
        text: `Hi ${fromUser.fullName},\n\nYou have been unassigned from the job "${job.title}" by ${user.fullName}. The job has been reassigned to ${toUser.fullName}.\n\nPlease check your dashboard for more details.`,
      });
    }
  }

  async onJobDeleted(payload: JobDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const jobTitle = payload.jobTitle;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'jobDeleted'>, {
      title: 'Job Deleted',
      type: 'jobDeleted',
      diff: [],
      description: `${user.fullName} deleted job ${jobTitle}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Customer Events ─────────────────────────────────────────

  async onCustomerCreated(payload: CustomerCreatedEvent) {
    const em = this.connection.db();
    const customerId = payload.customerId;
    const userId = payload.userId;

    const customer = await em.getRepository(Customer).findOne({
      id: customerId,
    });

    if (!customer) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'customerCreated'>, {
      title: 'Client Created',
      type: 'customerCreated',
      diff: [],
      description: `${user.fullName} created client ${customer.name}.`,
      user: user.id,
      customer: customer.id,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onCustomerUpdated(payload: CustomerUpdatedEvent) {
    const em = this.connection.db();
    const customerId = payload.customerId;
    const userId = payload.userId;
    const diff = payload.diff;

    const customer = await em.getRepository(Customer).findOne({
      id: customerId,
    });

    if (!customer) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(
      Customer,
      diff,
    );

    em.create(Activity<'customerUpdated'>, {
      title: 'Client Updated',
      type: 'customerUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated client ${customer.name}: ${diffText}.`,
      user: user.id,
      customer: customer.id,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onCustomerDeleted(payload: CustomerDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const customerName = payload.customerName;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'customerDeleted'>, {
      title: 'Client Deleted',
      type: 'customerDeleted',
      diff: [],
      description: `${user.fullName} deleted client ${customerName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Site Events ─────────────────────────────────────────────

  async onSiteCreated(payload: SiteCreatedEvent) {
    const em = this.connection.db();
    const siteId = payload.siteId;
    const userId = payload.userId;

    const site = await em.getRepository(Site).findOne(
      { id: siteId },
      {
        populate: ['customer'],
      },
    );

    if (!site) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'siteCreated'>, {
      title: 'Site Created',
      type: 'siteCreated',
      diff: [],
      description: `${user.fullName} created site ${site.title}.`,
      user: user.id,
      customer: site.customer.id,
      job: null,
      site: site.id,
      incident: null,
    });

    await em.flush();
  }

  async onSiteUpdated(payload: SiteUpdatedEvent) {
    const em = this.connection.db();
    const siteId = payload.siteId;
    const userId = payload.userId;
    const diff = payload.diff;

    const site = await em.getRepository(Site).findOne(
      { id: siteId },
      {
        populate: ['customer'],
      },
    );

    if (!site) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(Site, diff);

    em.create(Activity<'siteUpdated'>, {
      title: 'Site Updated',
      type: 'siteUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated site ${site.title}: ${diffText}.`,
      user: user.id,
      customer: site.customer.id,
      job: null,
      site: site.id,
      incident: null,
    });

    await em.flush();
  }

  async onSiteDeleted(payload: SiteDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const siteTitle = payload.siteTitle;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'siteDeleted'>, {
      title: 'Site Deleted',
      type: 'siteDeleted',
      diff: [],
      description: `${user.fullName} deleted site ${siteTitle}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Incident Events ─────────────────────────────────────────

  async onIncidentCreated(payload: IncidentCreatedEvent) {
    const em = this.connection.db();
    const incidentId = payload.incidentId;
    const userId = payload.userId;

    const incident = await em.getRepository(IncidentReport).findOne(
      { id: incidentId },
      {
        populate: ['site.customer'],
      },
    );

    if (!incident) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'incidentCreated'>, {
      title: 'Incident Created',
      type: 'incidentCreated',
      diff: [],
      description: `${user.fullName} created incident ${incident.title}.`,
      user: user.id,
      customer: incident.site?.$.customer.id,
      job: null,
      site: incident.site?.id ?? null,
      incident: incident.id,
    });

    await em.flush();
  }

  async onIncidentUpdated(payload: IncidentUpdatedEvent) {
    const em = this.connection.db();
    const incidentId = payload.incidentId;
    const userId = payload.userId;
    const diff = payload.diff;

    const incident = await em.getRepository(IncidentReport).findOne(
      { id: incidentId },
      {
        populate: ['site.customer'],
      },
    );

    if (!incident) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(
      IncidentReport,
      diff,
    );

    em.create(Activity<'incidentUpdated'>, {
      title: 'Incident Updated',
      type: 'incidentUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated incident ${incident.title}: ${diffText}.`,
      user: user.id,
      customer: incident.site?.$.customer.id,
      job: null,
      site: incident.site?.id ?? null,
      incident: incident.id,
    });

    await em.flush();
  }

  async onIncidentDeleted(payload: IncidentDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const incidentTitle = payload.incidentTitle;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'incidentDeleted'>, {
      title: 'Incident Deleted',
      type: 'incidentDeleted',
      diff: [],
      description: `${user.fullName} deleted incident ${incidentTitle}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Manager Events ──────────────────────────────────────────

  async onManagerCreated(payload: ManagerCreatedEvent) {
    const em = this.connection.db();
    const managerId = payload.managerId;
    const userId = payload.userId;

    const manager = await em.getRepository(Manager).findOne(
      { id: managerId },
      {
        populate: ['user'],
      },
    );

    if (!manager) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'managerCreated'>, {
      title: 'Manager Created',
      type: 'managerCreated',
      diff: [],
      description: `${user.fullName} created manager ${manager.user.$.fullName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onManagerUpdated(payload: ManagerUpdatedEvent) {
    const em = this.connection.db();
    const managerId = payload.managerId;
    const userId = payload.userId;
    const diff = payload.diff;

    const manager = await em.getRepository(Manager).findOne(
      { id: managerId },
      {
        populate: ['user'],
      },
    );

    if (!manager) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(User, diff);

    em.create(Activity<'managerUpdated'>, {
      title: 'Manager Updated',
      type: 'managerUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated manager ${manager.user.$.fullName}: ${diffText}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onManagerDeleted(payload: ManagerDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const managerName = payload.managerName;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'managerDeleted'>, {
      title: 'Manager Deleted',
      type: 'managerDeleted',
      diff: [],
      description: `${user.fullName} deleted manager ${managerName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Cleaner Events ──────────────────────────────────────────

  async onCleanerCreated(payload: CleanerCreatedEvent) {
    const em = this.connection.db();
    const cleanerId = payload.cleanerId;
    const userId = payload.userId;

    const cleaner = await em.getRepository(Cleaner).findOne(
      { id: cleanerId },
      {
        populate: ['user'],
      },
    );

    if (!cleaner) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'cleanerCreated'>, {
      title: 'Cleaner Created',
      type: 'cleanerCreated',
      diff: [],
      description: `${user.fullName} created cleaner ${cleaner.user.$.fullName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onCleanerUpdated(payload: CleanerUpdatedEvent) {
    const em = this.connection.db();
    const cleanerId = payload.cleanerId;
    const userId = payload.userId;
    const diff = payload.diff;

    const cleaner = await em.getRepository(Cleaner).findOne(
      { id: cleanerId },
      {
        populate: ['user'],
      },
    );

    if (!cleaner) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(User, diff);

    em.create(Activity<'cleanerUpdated'>, {
      title: 'Cleaner Updated',
      type: 'cleanerUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated cleaner ${cleaner.user.$.fullName}: ${diffText}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onCleanerDeleted(payload: CleanerDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const cleanerName = payload.cleanerName;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'cleanerDeleted'>, {
      title: 'Cleaner Deleted',
      type: 'cleanerDeleted',
      diff: [],
      description: `${user.fullName} deleted cleaner ${cleanerName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Customer User Events ────────────────────────────────────

  async onCustomerUserCreated(payload: CustomerUserCreatedEvent) {
    const em = this.connection.db();
    const customerUserId = payload.customerUserId;
    const userId = payload.userId;

    const customerUser = await em.getRepository(CustomerUser).findOne(
      { id: customerUserId },
      {
        populate: ['user', 'customer'],
      },
    );

    if (!customerUser) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'customerUserCreated'>, {
      title: 'Client User Created',
      type: 'customerUserCreated',
      diff: [],
      description: `${user.fullName} created client user ${customerUser.user.$.fullName}.`,
      user: user.id,
      customer: customerUser.customer.id,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onCustomerUserUpdated(payload: CustomerUserUpdatedEvent) {
    const em = this.connection.db();
    const customerUserId = payload.customerUserId;
    const userId = payload.userId;
    const diff = payload.diff;

    const customerUser = await em.getRepository(CustomerUser).findOne(
      { id: customerUserId },
      {
        populate: ['user', 'customer'],
      },
    );

    if (!customerUser) {
      return;
    }

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const diffText = await this.entityPatcher.transformDiffToText(User, diff);

    em.create(Activity<'customerUserUpdated'>, {
      title: 'Client User Updated',
      type: 'customerUserUpdated',
      diff: diff.map((d) => ({
        key: d.key.toString(),
        from: d.from,
        to: d.to,
      })),
      description: `${user.fullName} updated client user ${customerUser.user.$.fullName}: ${diffText}.`,
      user: user.id,
      customer: customerUser.customer.id,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  async onCustomerUserDeleted(payload: CustomerUserDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const customerUserName = payload.customerUserName;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'customerUserDeleted'>, {
      title: 'Client User Deleted',
      type: 'customerUserDeleted',
      diff: [],
      description: `${user.fullName} deleted client user ${customerUserName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }

  // ─── Generic User Deleted Event ──────────────────────────────

  async onUserDeleted(payload: UserDeletedEvent) {
    const em = this.connection.db();
    const userId = payload.userId;
    const deletedUserName = payload.deletedUserName;
    const deletedUserRole = payload.deletedUserRole;

    const user = await em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    em.create(Activity<'userDeleted'>, {
      title: 'User Deleted',
      type: 'userDeleted',
      diff: [],
      description: `${user.fullName} deleted ${deletedUserRole} ${deletedUserName}.`,
      user: user.id,
      customer: null,
      job: null,
      site: null,
      incident: null,
    });

    await em.flush();
  }
}
