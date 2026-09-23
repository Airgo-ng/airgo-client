import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { authApi } from "@/features/auth/api";
import { ApiError } from "@/lib/api-client";

const DEBOUNCE_MS = 500;

type Params = {
  accountNumber: string;
  bankCode: string;
};

/**
 * Debounces account number + bank code, then resolves the account name via
 * Paystack (proxied through the backend). Returns the resolved name and a
 * friendly error message for the green/red banner under the field.
 */
export function useResolveBankAccount({ accountNumber, bankCode }: Params) {
  const [debounced, setDebounced] = useState(params(accountNumber, bankCode));

  useEffect(() => {
    const handle = setTimeout(
      () => setDebounced(params(accountNumber, bankCode)),
      DEBOUNCE_MS,
    );
    return () => clearTimeout(handle);
  }, [accountNumber, bankCode]);

  const isReady =
    debounced.accountNumber.length === 10 && Boolean(debounced.bankCode);

  const query = useQuery({
    queryKey: [
      "resolve-bank-account",
      debounced.accountNumber,
      debounced.bankCode,
    ],
    queryFn: () => authApi.resolveBankAccount(debounced),
    enabled: isReady,
    retry: false,
    staleTime: 5 * 60_000,
  });

  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.isError
        ? "We couldn't resolve this account. Check the details and try again."
        : undefined;

  return {
    accountName: query.data?.accountName,
    isResolving: query.isFetching,
    errorMessage,
  };
}

function params(accountNumber: string, bankCode: string): Params {
  return { accountNumber: accountNumber.trim(), bankCode };
}
