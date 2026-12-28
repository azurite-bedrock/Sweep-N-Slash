import { ItemStack, Player, system, world } from '@minecraft/server';
import { Sounds } from '../Files.ts';
import { isTeam } from '../shared/team.ts';
import { itemHasFlag } from '../stats/item.ts';
import { Game } from '../shared/game.ts';
import { getStatus } from '../shared/status.ts';

export function registerProjectileHandlers(): void {
    world.afterEvents.projectileHitEntity.subscribe((event) => {
        const { source: player, projectile } = event;
        const target = event.getEntityHit().entity;

        if (!player || !target) return;
        if (!Game.isAddonEnabled()) return;
        if (isTeam(player, target)) return;

        const configCheck =
            player instanceof Player && player.getDynamicProperty('bowHitSound') == true;
        if (
            configCheck &&
            target instanceof Player &&
            player !== target &&
            projectile.typeId === 'minecraft:arrow'
        ) {
            (player as Player).playSound(Sounds.GamePlayerBowDing, { pitch: 0.5 });
        }
    });

    world.afterEvents.entitySpawn.subscribe(({ cause, entity }) => {
        if (!Game.isAddonEnabled()) return;
        if (!entity?.isValid) return;

        const projectileComp = entity?.getComponent('projectile');
        const owner = projectileComp?.owner;
        if (!owner) return;

        const ownerVel = owner.getVelocity();
        system.run(() => {
            const status = getStatus(owner as Player);
            const item = status.usedItemStack;
            if (itemHasFlag(item as ItemStack, 'no_inherit')) return;
            entity.applyImpulse(ownerVel);
        });
    });
}
