import type { DeviceModelInternal, FirmwareRelease } from '@trezor/device-utils';

import { Features, FirmwareType, StrictFeatures, VersionArray } from '../types';
import { versionUtils } from '@trezor/utils';

export const isStrictFeatures = (extFeatures: Features): extFeatures is StrictFeatures =>
    [1, 2].includes(extFeatures.major_version) &&
    (extFeatures.firmware_present === false ||
        extFeatures.bootloader_mode == null ||
        extFeatures.bootloader_mode === true);

// Finds the best compatible firmware from a data object for a given device version.
export function findCompatibleReleaseByFirmwareVersion(
    data: Record<string, FirmwareRelease>,
    currentDeviceVersion: VersionArray,
): FirmwareRelease | undefined {
    console.log('findCompatibleReleaseByFirmwareVersion');
    console.log('data', data);
    console.log('Object.keys(data)', Object.keys(data));
    if (!data || Object.keys(data).length === 0) {
        return undefined;
    }

    const availableFirmwares = Object.values(data);
    console.log('availableFirmwares', availableFirmwares);

    const sortedFirmwares = availableFirmwares.sort((a, b) =>
        versionUtils.isNewer(b.version, a.version) ? 1 : -1,
    );
    console.log('sortedFirmwares', sortedFirmwares);
    const compatibleFirmware = sortedFirmwares.find(fw =>
        versionUtils.isNewer(currentDeviceVersion, fw.min_firmware_version),
    );
    console.log('compatibleFirmware', compatibleFirmware);

    return compatibleFirmware;
}

// Finds the best compatible firmware from a data object for a given device bootloader version.
export function findCompatibleReleaseByBootloaderVersion(
    data: Record<string, FirmwareRelease>,
    currentDeviceVersion: VersionArray,
): FirmwareRelease | undefined {
    console.log('findCompatibleReleaseByFirmwareVersion');
    console.log('data', data);
    console.log('Object.keys(data)', Object.keys(data));
    if (!data || Object.keys(data).length === 0) {
        return undefined;
    }

    const availableFirmwares = Object.values(data);
    console.log('availableFirmwares', availableFirmwares);

    const sortedFirmwares = availableFirmwares.sort((a, b) =>
        versionUtils.isNewer(b.version, a.version) ? 1 : -1,
    );
    console.log('sortedFirmwares', sortedFirmwares);
    const compatibleFirmware = sortedFirmwares.find(fw =>
        versionUtils.isNewer(currentDeviceVersion, fw.min_bootloader_version),
    );
    console.log('compatibleFirmware', compatibleFirmware);

    return compatibleFirmware;
}

// TODO(karliatto): use the 3 functions below to get the right release in Device.
// export const isValidReleases = (extReleases: any): extReleases is FirmwareRelease[] =>
//     Array.isArray(extReleases) &&
//     extReleases.every(
//         release =>
//             release.version && release.min_firmware_version && release.min_bootloader_version,
//     );

// export const filterSafeListByBootloader = (
//     releasesList: FirmwareRelease,
//     bootloaderVersion: VersionArray,
// ) => {
//     // bootloader_version indicates that there could be more than one version
//     const bootloaderVersions = releasesList.flatMap(item =>
//         item.bootloader_version ? [item.bootloader_version] : [],
//     );
//     // find at least one compatible release by bootloader_version
//     const compatibleRelease = bootloaderVersions.find(item =>
//         versionUtils.isNewerOrEqual(item, bootloaderVersion),
//     );

//     if (bootloaderVersions.length > 0 && !compatibleRelease) {
//         // no compatible releases, bootloaderVersion is greater than any known
//         return [];
//     }

//     return releasesList.filter(
//         item =>
//             (!item.min_bootloader_version ||
//                 versionUtils.isNewerOrEqual(bootloaderVersion, item.min_bootloader_version)) &&
//             (!item.bootloader_version ||
//                 versionUtils.isNewerOrEqual(item.bootloader_version, bootloaderVersion)),
//     );
// };

// export const filterSafeListByFirmware = (
//     releasesList: FirmwareRelease,
//     firmwareVersion: VersionArray,
// ) =>
//     releasesList.filter(item =>
//         versionUtils.isNewerOrEqual(firmwareVersion, item.min_firmware_version),
//     );

export const buildLocalFirmwareFileName = (
    firmwareType: FirmwareType,
    deviceModel: DeviceModelInternal,
    version: VersionArray,
) => {
    const firmwareTypeFileString = firmwareType === FirmwareType.BitcoinOnly ? '-bitcoinonly' : '';

    return `trezor-${deviceModel.toLowerCase()}-${version.join('.')}${firmwareTypeFileString}.bin`;
};

export const buildIntermediaryFirmwareFileName = (
    internalModel: DeviceModelInternal,
    version: number,
) => `trezor-${internalModel}-inter-v${version}.bin`;

export const getFirmwareMode = (features: Features) => {
    if (features.bootloader_mode) return 'bootloader';
    if (!features.initialized) return 'initialize';
    if (features.no_backup) return 'seedless';

    return 'normal';
};

export const getFirmwareType = (features: Features) => {
    let type = FirmwareType.Universal;
    // Vendor headers have been changed in 2.6.3.
    if (features.fw_vendor === 'Trezor Bitcoin-only') {
        type = FirmwareType.BitcoinOnly;
    } else if (features.fw_vendor === 'Trezor') {
        type = FirmwareType.Universal;
    } else if (getFirmwareMode(features) !== 'bootloader') {
        // Relevant for T1B1, T2T1 and custom firmware with a different vendor header. Capabilities do not work in bootloader mode.
        type =
            features.capabilities &&
            features.capabilities.length > 0 &&
            !features.capabilities.includes('Capability_Bitcoin_like')
                ? FirmwareType.BitcoinOnly
                : FirmwareType.Universal;
    } else if (getFirmwareMode(features) === 'bootloader' && features.unit_btconly) {
        // This is a factory reset bitcoin-only device, should be considered bitcoin-only.
        type = FirmwareType.BitcoinOnly;
    }

    return type;
};
