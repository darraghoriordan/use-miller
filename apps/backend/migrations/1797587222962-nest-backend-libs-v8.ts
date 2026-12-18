import { MigrationInterface, QueryRunner } from "typeorm";

// eslint-disable-next-line @typescript-eslint/naming-convention
export class NestBackendLibsV81797587222962 implements MigrationInterface {
    name = "NestBackendLibsV81797587222962";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "stripe_checkout_attempt" ADD "stripePaymentIntentId" character varying(255)`,
        );
        await queryRunner.query(
            `ALTER TABLE "stripe_payment_event" ADD "lastReplayedBy" uuid`,
        );
        await queryRunner.query(
            `ALTER TABLE "stripe_payment_event" ADD "lastReplayedAt" TIMESTAMP WITH TIME ZONE`,
        );
        await queryRunner.query(
            `CREATE UNIQUE INDEX "IDX_d858b2200e0f09894567eca1cd" ON "stripe_checkout_attempt"  ("stripePaymentIntentId") `,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `DROP INDEX "public"."IDX_d858b2200e0f09894567eca1cd"`,
        );
        await queryRunner.query(
            `ALTER TABLE "stripe_payment_event" DROP COLUMN "lastReplayedAt"`,
        );
        await queryRunner.query(
            `ALTER TABLE "stripe_payment_event" DROP COLUMN "lastReplayedBy"`,
        );
        await queryRunner.query(
            `ALTER TABLE "stripe_checkout_attempt" DROP COLUMN "stripePaymentIntentId"`,
        );
    }
}
