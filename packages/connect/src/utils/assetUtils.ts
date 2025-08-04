import { firmwareAssets } from '@trezor/connect-common/files/firmware';
import {
    DeviceModelInternal,
    FirmwareRelease,
    FirmwareType,
    VersionArray,
} from '@trezor/device-utils';
import { findCompatibleReleaseByFirmwareVersion } from './firmwareUtils';

type FirmwareAssetMap = {
    [device: string]: {
        [type: string]: {
            [file: string]: FirmwareRelease;
        };
    };
};

console.log('firmwareAssets', firmwareAssets);
console.log('firmwareAssets', JSON.stringify(firmwareAssets.t2t1.bitcoinonly, null, 2));

const compatibleRelease = findCompatibleReleaseByFirmwareVersion(
    firmwareAssets.t2t1.universal,
    [2, 0, 7],
);
console.log('compatibleRelease', compatibleRelease);

export const getReleaseAsset = (
    deviceModel: DeviceModelInternal,
    version: VersionArray,
    firmwareType: FirmwareType,
) => {
    const firmwareTypeInFileName =
        firmwareType === FirmwareType.BitcoinOnly ? 'bitcoinonly' : 'universal';
    const fileName = `${deviceModel.toLowerCase()}-${version.join('.')}-${firmwareTypeInFileName}`;
    const deviceModelLower = deviceModel.toLowerCase();

    const asset = (firmwareAssets as FirmwareAssetMap)?.[deviceModelLower]?.[
        firmwareTypeInFileName
    ]?.[fileName];

    return asset as FirmwareRelease;
};

export const firmwareReleaseConfigAssets = require('@trezor/connect-common/files/firmware/release/releases.v1.json');

export const tryLocalAssetRequire = (url: string) => {
    const fileUrl = url.split('?')[0];

    switch (fileUrl) {
        case './data/coins.json':
            return require('@trezor/connect-common/files/coins.json');
        case './data/coins-eth.json':
            return require('@trezor/connect-common/files/coins-eth.json');
        case './data/messages/messages.json':
            return require('@trezor/protobuf/messages.json');
    }

    return null;
};
