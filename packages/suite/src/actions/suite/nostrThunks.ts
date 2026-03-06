import { kinds, nip17, SimplePool } from 'nostr-tools';
import { hexToBytes } from 'nostr-tools/utils';

import { createThunk } from '@suite-common/redux-utils';
import TrezorConnect from '@trezor/connect';

import { openModal } from 'src/actions/suite/modalActions';

const DEFAULT_RELAYS = [
    'wss://relay.damus.io',
    'wss://relay.nostr.band',
    'wss://nos.lol',
    'wss://relay.primal.net',
    'wss://nip17.com'
];

// const NOSTR_DEFAULT_PATH = "m/44'/1237'/0'/0/0";

let pool: SimplePool | null = null;
let subscription: { close: () => void } | null = null;

export const initNostrThunk = createThunk('@nostr/init', async (_args, { dispatch }) => {
    console.log('[nostr] initNostrThunk started');

    // console.log('[nostr] requesting public key from Trezor, path:', NOSTR_DEFAULT_PATH);
    // const pubkeyResult = await TrezorConnect.nostrGetPublicKey({
    //     path: NOSTR_DEFAULT_PATH,
    //     showOnTrezor: false,
    // });
    // console.log('[nostr] nostrGetPublicKey result:', pubkeyResult);

    // if (!pubkeyResult.success) {
    //     console.warn('[nostr] failed to get public key:', pubkeyResult.payload.error);

    //     return;
    // }

    // const { pubkey } = pubkeyResult.payload;
    // TODO: just for dev - pubkey from all seed. 
    // const pubkey = '43c7046ec40c56e989a45483fc5da41819f289cf1d047f1e51e46185a356cec5';

    const privkey = '37e9faf84a02c59f403f7c6c45eabff33c535f63bfd97915842e5fc0d3e1c627';
    const pubkey = 'b625db1cb7fd31ace50b2a389bd3a4ed4024dd8d94d435d201dc9c93cc892b2e';
    console.log('[nostr] got pubkey:', pubkey);

    if (subscription) {
        console.log('[nostr] closing existing subscription');
        subscription.close();
        subscription = null;
    }

    if (!pool) {
        console.log('[nostr] creating new SimplePool');
        pool = new SimplePool();
    }

    console.log('[nostr] subscribing to relays:', DEFAULT_RELAYS, 'filter: kind', kinds.GiftWrap, '#p', pubkey);
    subscription = pool.subscribe(
        DEFAULT_RELAYS,
        { kinds: [kinds.GiftWrap], '#p': [pubkey] },
        {
            onevent(event) {
                console.log('[nostr] received gift wrap event:', event);

                let rumor = null;
                try {
                    rumor = nip17.unwrapEvent(event, hexToBytes(privkey));
                    console.log('[nostr] decrypted rumor:', rumor);
                } catch (err) {
                    console.warn('[nostr] failed to decrypt gift wrap:', err);
                }

                dispatch(
                    openModal({
                        type: 'nostr-dm-received',
                        event: {
                            id: event.id,
                            pubkey: event.pubkey,
                            created_at: event.created_at,
                            kind: event.kind,
                            tags: event.tags,
                            sig: event.sig,
                        },
                        rumor,
                    }),
                );
            },
        },
    );
    console.log('[nostr] subscription active, listening for NIP-17 events');
});

export const cleanupNostrThunk = createThunk('@nostr/cleanup', () => {
    console.log('[nostr] cleanupNostrThunk: closing subscription and pool');
    if (subscription) {
        subscription.close();
        subscription = null;
        console.log('[nostr] subscription closed');
    }
    if (pool) {
        pool.destroy();
        pool = null;
        console.log('[nostr] pool destroyed');
    }
});
