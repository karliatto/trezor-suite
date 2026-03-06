import { useState } from 'react';


import { Translation, useTranslation } from '@suite/intl';
import { Button, Card, Column, H3, Input, Modal, Row, Text } from '@trezor/components';
import TrezorConnect from '@trezor/connect';
import { spacings } from '@trezor/theme';

import { SettingsLayout } from 'src/components/settings/SettingsLayout';
import { useDispatch, useSelector } from 'src/hooks/suite';
import { contactListActions } from 'src/reducers/contactList';
import type { Contact, ContactListRootState } from 'src/reducers/contactList';

const selectContacts = (state: ContactListRootState) => state.contactList.contacts;

const NOSTR_DEFAULT_PATH = "m/44'/1237'/0'/0/0";

const AddContactModal = ({ onClose }: { onClose: () => void }) => {
    const dispatch = useDispatch();
    const { translationString } = useTranslation();
    const [name, setName] = useState('');
    const [npub, setNpub] = useState('');
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAdd = async () => {
        console.log('handleAdd !!!');
        setIsPending(true);
        setError(null);

        console.log('NOSTR_DEFAULT_PATH', NOSTR_DEFAULT_PATH);
        // const result = await TrezorConnect.nostrGetPublicKey({ path: NOSTR_DEFAULT_PATH });
        //{"created_at": 1700000000, "kind": 27922, "tags": [], "content": "Alice/npub1xyz..."}
        const nostrEvent = {
            path: NOSTR_DEFAULT_PATH,
            created_at: (new Date()).getTime(),
            kind: 27922,
            tags: [],
            content: `${name}/${npub}]`,
        };

        const result = await TrezorConnect.nostrSignEvent(nostrEvent); 
        // now returns { pubkey, id, signature }.
        console.log('result', result);
        /**
         * This is the payload:
         *  id
            : 
            "b21c1e43d1e9b034101a770146351ec35a49c9a01e7c4bd7b7ea664726930106"
            pubkey
            : 
            "43c7046ec40c56e989a45483fc5da41819f289cf1d047f1e51e46185a356cec5"
            signature
            : 
            "6a53684cd7ef2c7206512aefc51395a3e7eeab173f6968bff5d0ccd739974e718ba3616be79864eb4fecc63cf6b53ee4067730f3b60892c76d4bf3546fb44a26"

         */

        if (!result.success) {
            setError(result.error.message);
            setIsPending(false);

            return;
        }

        dispatch(
            contactListActions.addContact({
                id: Date.now().toString(),
                name: name.trim(),
                nostrNpub: npub,
                verification: {
                    id: result.payload.id,
                    pubkey: result.payload.pubkey,
                    signature: result.payload.signature,
                },
            }),
        );
        onClose();
    };

    return (
        <Modal.Backdrop onClick={onClose}>
            <Modal.ModalBase
                heading={<Translation id="TR_ADD_CONTACT" />}
                onCancel={onClose}
                width={480}
                bottomContent={
                    <>
                        <Modal.Button
                            onClick={handleAdd}
                            isDisabled={!name.trim() || isPending}
                            isLoading={isPending}
                        >
                            <Translation id="TR_ADD_CONTACT" />
                        </Modal.Button>
                        <Modal.Button
                            intent="neutral"
                            priority="secondary"
                            onClick={onClose}
                            isDisabled={isPending}
                        >
                            <Translation id="TR_CANCEL" />
                        </Modal.Button>
                    </>
                }
            >
                <Column gap={spacings.md}>
                    <Input
                        label={translationString('TR_NAME')}
                        value={name}
                        onChange={e => setName(e.target.value)}
                        data-testid="@contact-list/name-input"
                        isDisabled={isPending}
                    />
                    <Input
                        label={"NPUB"}
                        value={npub}
                        onChange={e => setNpub(e.target.value)}
                        data-testid="@contact-list/nput-input"
                        isDisabled={isPending}
                    />
                    {error && <Text intent="red">{error}</Text>}
                </Column>
            </Modal.ModalBase>
        </Modal.Backdrop>
    );
};

const MyPublicKeyModal = ({ pubkey, onClose }: { pubkey: string; onClose: () => void }) => (
    <Modal.Backdrop onClick={onClose}>
        <Modal.ModalBase
            heading="My Nostr Public Key"
            onCancel={onClose}
            width={480}
            bottomContent={
                <Modal.Button onClick={onClose}>
                    <Translation id="TR_CLOSE" />
                </Modal.Button>
            }
        >
            <Column gap={spacings.md}>
                <Text typographyStyle="body-xs" intent="neutral" priority="secondary">
                    Your Trezor-derived Nostr public key (hex):
                </Text>
                <div style={{ wordBreak: 'break-all' }}>
                    <Text typographyStyle="body-sm-strong">{pubkey}</Text>
                </div>
            </Column>
        </Modal.ModalBase>
    </Modal.Backdrop>
);

export const SettingsContactList = () => {
    const contacts = useSelector(selectContacts);
    const [modalOpen, setModalOpen] = useState(false);
    const [myPubkey, setMyPubkey] = useState<string | null>(null);
    const [pubkeyLoading, setPubkeyLoading] = useState(false);

    const handleGetMyPubkey = async () => {
        setPubkeyLoading(true);
        const result = await TrezorConnect.nostrGetPublicKey({ path: NOSTR_DEFAULT_PATH });
        setPubkeyLoading(false);
        if (result.success) {
            setMyPubkey(result.payload.pubkey);
        }
    };

    const myPubkeyButton = (
        <Button
            iconLeft="key"
            intent="brand"
            size="small"
            onClick={handleGetMyPubkey}
            isLoading={pubkeyLoading}
            data-testid="@settings/contact-list/my-pubkey-button"
        >
            Get my public key
        </Button>
    );

    const addButton = (
        <Button
            iconLeft="plus"
            intent="neutral"
            priority="secondary"
            size="small"
            onClick={() => setModalOpen(true)}
            data-testid="@settings/contact-list/add-button"
        >
            <Translation id="TR_ADD_CONTACT" />
        </Button>
    );

    return (
        <SettingsLayout>
            {modalOpen && <AddContactModal onClose={() => setModalOpen(false)} />}
            {myPubkey && (
                <MyPublicKeyModal pubkey={myPubkey} onClose={() => setMyPubkey(null)} />
            )}

            {contacts.length === 0 ? (
                <Column flex="1" justifyContent="center" alignItems="center" gap={spacings.md}>
                    <H3 align="center">
                        <Translation id="TR_CONTACT_LIST" />
                    </H3>
                    <Text align="center" intent="neutral" priority="secondary">
                        <Translation id="TR_NO_CONTACTS" />
                    </Text>
                    <Row gap={spacings.sm}>
                        {myPubkeyButton}
                        {addButton}
                    </Row>
                </Column>
            ) : (
                <Column gap={spacings.md}>
                    <Row justifyContent="flex-end" gap={spacings.sm}>
                        {myPubkeyButton}
                        {addButton}
                    </Row>
                    <Card paddingType="none">
                        <Column hasDivider>
                            {contacts.map((contact: Contact) => (
                                <Column key={contact.id} gap={spacings.xs} padding={spacings.md}>
                                    <Row gap={spacings.md}>
                                        <Column flex="1">
                                            <Text typographyStyle="body-md-strong">
                                                {contact.name}
                                            </Text>
                                            {contact.nostrNpub && (
                                                <Text
                                                    typographyStyle="hint"
                                                    intent="neutral"
                                                    priority="secondary"
                                                >
                                                    {contact.nostrNpub}
                                                </Text>
                                            )}
                                        </Column>
                                        {contact.verification !== null ? (
                                            <Text
                                                typographyStyle="body-sm-strong"
                                                color="textPrimaryDefault"
                                            >
                                                VERIFIED
                                            </Text>
                                        ) : (
                                            <Text intent="neutral" priority="secondary">
                                                NOT VERIFIED
                                            </Text>
                                        )}
                                    </Row>
                                    {contact.verification !== null && (
                                        <Column gap={spacings.xxs} paddingLeft={spacings.sm}>
                                            <Text typographyStyle="hint" intent="neutral" priority="secondary">
                                                id: {contact.verification.id}
                                            </Text>
                                            <Text typographyStyle="hint" intent="neutral" priority="secondary">
                                                pubkey: {contact.verification.pubkey}
                                            </Text>
                                            <Text typographyStyle="hint" intent="neutral" priority="secondary">
                                                signature: {contact.verification.signature}
                                            </Text>
                                        </Column>
                                    )}
                                </Column>
                            ))}
                        </Column>
                    </Card>
                </Column>
            )}
        </SettingsLayout>
    );
};
