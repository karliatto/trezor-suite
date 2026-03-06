import { useState } from 'react';


import { Translation, useTranslation } from '@suite/intl';
import { Button, Card, Checkbox, Column, H3, Input, Modal, Row, Text } from '@trezor/components';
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
    const [isVerified, setIsVerified] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAdd = async () => {
        console.log('handleAdd !!!');
        setIsPending(true);
        setError(null);

        console.log('NOSTR_DEFAULT_PATH', NOSTR_DEFAULT_PATH);
        const result = await TrezorConnect.nostrGetPublicKey({ path: NOSTR_DEFAULT_PATH });
        console.log('result', result);

        if (!result.success) {
            setError(result.payload.error);
            setIsPending(false);

            return;
        }

        dispatch(
            contactListActions.addContact({
                id: Date.now().toString(),
                name: name.trim(),
                nostrNpub: result.payload.pubkey,
                isVerified,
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
                    <Checkbox
                        isChecked={isVerified}
                        onClick={() => setIsVerified(v => !v)}
                        isDisabled={isPending}
                    >
                        <Translation id="TR_VERIFIED" />
                    </Checkbox>
                    {error && <Text intent="red">{error}</Text>}
                </Column>
            </Modal.ModalBase>
        </Modal.Backdrop>
    );
};

export const SettingsContactList = () => {
    const contacts = useSelector(selectContacts);
    const [modalOpen, setModalOpen] = useState(false);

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

            {contacts.length === 0 ? (
                <Column flex="1" justifyContent="center" alignItems="center" gap={spacings.md}>
                    <H3 align="center">
                        <Translation id="TR_CONTACT_LIST" />
                    </H3>
                    <Text align="center" intent="neutral" priority="secondary">
                        <Translation id="TR_NO_CONTACTS" />
                    </Text>
                    {addButton}
                </Column>
            ) : (
                <Column gap={spacings.md}>
                    <Row justifyContent="flex-end">{addButton}</Row>
                    <Card paddingType="none">
                        <Column hasDivider>
                            {contacts.map((contact: Contact) => (
                                <Row key={contact.id} gap={spacings.md} padding={spacings.md}>
                                    <Column flex="1">
                                        <Text typographyStyle="body-md-strong">{contact.name}</Text>
                                    </Column>
                                    {contact.isVerified ? (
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
                            ))}
                        </Column>
                    </Card>
                </Column>
            )}
        </SettingsLayout>
    );
};
