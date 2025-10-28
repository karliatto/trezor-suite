import { Bip329Label } from '@suite-common/metadata-types';
import { AddressLabel } from './evolu/addressLabels';
import { OutputLabel } from './evolu/outputLabels';

export const transformToBip329 = (
    walletLabel: string | null,
    outputLabels: OutputLabel[],
    addressLabels: AddressLabel[],
    descriptor: string | undefined,
    allSpendable = true,
): Bip329Label[] => {
    console.log('transformToBip329', transformToBip329);

    const bip329Labels: Bip329Label[] = [];

    if (descriptor) {
        bip329Labels.push({
            type: 'xpub',
            ref: descriptor,
            label: walletLabel ?? '',
        });
    }

    if (outputLabels.length > 0) {
        for (const { txId, outputIndex, label } of outputLabels) {
            bip329Labels.push({
                type: 'output',
                ref: `${txId}:${outputIndex}`,
                label: label ?? '',
                spendable: allSpendable, // Right now Trezor Suite does not allow to set sependable so all are `true`.
            });
        }
    }

    if (addressLabels.length > 0) {
        for (const { address, label } of addressLabels) {
            console.log('address', address);
            console.log('label', label);
            bip329Labels.push({
                type: 'addr',
                ref: address,
                label: label ?? '',
            });
        }
    }

    return bip329Labels;
};
