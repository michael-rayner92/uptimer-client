"use client";

import { FC } from "react";
import PageLoader from "@/components/PageLoader";
import ContactForm from "../../components/ContactForm";
import { useContactGroupCreate } from "../../hooks/useContactGroup";

const CreateContact: FC = () => {
  const {
    isPending,
    emails,
    itemInput,
    notificationGroup,
    setEmails,
    setItemInput,
    setNotificationGroup,
    onHandleSubmit,
  } = useContactGroupCreate();

  return (
    <>
      {isPending ? (
        <PageLoader />
      ) : (
        <ContactForm
          label="Create Group"
          emails={emails}
          itemInput={itemInput}
          notificationGroup={notificationGroup}
          setEmails={setEmails}
          setItemInput={setItemInput}
          setNotificationGroup={setNotificationGroup}
          onFormHandler={onHandleSubmit}
        />
      )}
    </>
  );
};

export default CreateContact;
