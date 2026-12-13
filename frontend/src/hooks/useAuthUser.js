import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAuthUser } from "../lib/api";

const useAuthUser = () => {
  const { data, isLoading: queryLoading } = useQuery({
    queryKey: ["authUser"],
    queryFn: getAuthUser,
    retry: false,
  });

  const authUser = useMemo(() => {
    if (!data?.user) return null;
    return {
      ...data.user,
      profilePic:
        data.user.profilePic && data.user.profilePic !== ""
          ? data.user.profilePic
          : "/default-avatar.png",
    };
  }, [data]);

  return { authUser, isLoading: queryLoading };
};

export default useAuthUser;
