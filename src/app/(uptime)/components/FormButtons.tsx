import { FC, ReactElement } from "react";
import Link from "next/link";
import Button from "@/components/Button";

interface FormButtonsProps {
  href: string;
  buttonLabel: string;
}

const FormButtons: FC<FormButtonsProps> = ({
  href,
  buttonLabel,
}): ReactElement => {
  return (
    <div className="flex m-auto my-6 justify-end gap-x-4 w-[80%]">
      <Link
        href={href}
        className="rounded bg-red-500 px-8 py-3 text-center text-sm font-fold text-white hover:bg-red-400 md:text-base md:py-3 focus:outline-none"
      >
        Cancel
      </Link>

      <Button
        type="submit"
        label={buttonLabel}
        className="rounded bg-blue-500 px-8 py-3 text-center text-sm font-fold text-white hover:bg-blue-400 md:text-base md:py-3 focus:outline-none"
      />
    </div>
  );
};

export default FormButtons;
