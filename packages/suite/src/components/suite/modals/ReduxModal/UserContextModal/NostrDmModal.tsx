import { UserContextPayload } from '@suite-common/suite-types';
import { Column, H3, Modal, Paragraph, Row, Text } from '@trezor/components';
import { spacings } from '@trezor/theme';

import { onCancel as closeModal } from 'src/actions/suite/modalActions';
import { useDispatch } from 'src/hooks/suite';

type NostrDmModalProps = Extract<UserContextPayload, { type: 'nostr-dm-received' }>;

export const NostrDmModal = ({ event, rumor }: NostrDmModalProps) => {
    const dispatch = useDispatch();

    const close = () => dispatch(closeModal());

    const receivedAt = new Date(event.created_at * 1000).toLocaleString();
    const senderShort = rumor
        ? `${rumor.pubkey.slice(0, 12)}…${rumor.pubkey.slice(-8)}`
        : null;

    return (
        <Modal
            onCancel={close}
            heading={<H3>New message (NIP-17)</H3>}
            bottomContent={<Modal.Button onClick={close}>Close</Modal.Button>}
            width={560}
            iconName="envelope"
        >
            <Column gap={spacings.md} alignItems="stretch">
                {rumor ? (
                    <Column gap={spacings.xs} alignItems="stretch">
                        <Row justifyContent="space-between">
                            <Text typographyStyle="body-xs" intent="neutral" priority="secondary">
                                From
                            </Text>
                            <Text typographyStyle="body-xs">{senderShort}</Text>
                        </Row>
                        <Row justifyContent="space-between">
                            <Text typographyStyle="body-xs" intent="neutral" priority="secondary">
                                Received
                            </Text>
                            <Text typographyStyle="body-xs">{receivedAt}</Text>
                        </Row>
                        <Paragraph>{rumor.content}</Paragraph>
                    </Column>
                ) : (
                    <Column gap={spacings.xs} alignItems="stretch">
                        <Paragraph intent="neutral">
                            Received an encrypted message but could not decrypt it.
                        </Paragraph>
                        <Row justifyContent="space-between">
                            <Text typographyStyle="body-xs" intent="neutral" priority="secondary">
                                Received
                            </Text>
                            <Text typographyStyle="body-xs">{receivedAt}</Text>
                        </Row>
                        <Row justifyContent="space-between">
                            <Text typographyStyle="body-xs" intent="neutral" priority="secondary">
                                Event ID
                            </Text>
                            <Text typographyStyle="body-xs">
                                {event.id.slice(0, 12)}…{event.id.slice(-8)}
                            </Text>
                        </Row>
                    </Column>
                )}
            </Column>
        </Modal>
    );
};
