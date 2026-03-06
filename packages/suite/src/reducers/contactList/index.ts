import { createReducerWithExtraDeps } from '@suite-common/redux-utils';
import { createAction } from '@reduxjs/toolkit';

export type ContactVerification = {
    id: string;
    pubkey: string;
    signature: string;
};

export type Contact = {
    id: string;
    name: string;
    nostrNpub?: string;
    verification: ContactVerification | null;
};

export type ContactListState = {
    contacts: Contact[];
};

export type ContactListRootState = {
    contactList: ContactListState;
};

const initialState: ContactListState = {
    contacts: [],
};

export const contactListActions = {
    addContact: createAction<Contact>('contactList/addContact'),
    updateContact: createAction<Contact>('contactList/updateContact'),
    removeContact: createAction<string>('contactList/removeContact'),
};

export const contactListReducer = createReducerWithExtraDeps<ContactListState>(
    initialState,
    (builder, extra) => {
        builder
            .addCase(extra.actionTypes.storageLoad, extra.reducers.storageLoadContactList)
            .addCase(contactListActions.addContact, (state, action) => {
                state.contacts.push(action.payload);
            })
            .addCase(contactListActions.updateContact, (state, action) => {
                const index = state.contacts.findIndex(c => c.id === action.payload.id);
                if (index !== -1) {
                    state.contacts[index] = action.payload;
                }
            })
            .addCase(contactListActions.removeContact, (state, action) => {
                state.contacts = state.contacts.filter(c => c.id !== action.payload);
            });
    },
);
