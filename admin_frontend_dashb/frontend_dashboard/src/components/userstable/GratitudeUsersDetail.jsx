import UserDetailTable from "../UserDetailTable";
import { Heart } from "lucide-react";
import { getGratitudeUsersByDate, getGratitudeUsersByRange } from "../../api";

export default function GratitudeUsersDetail(props) {
  return (
    <UserDetailTable
      title="Gratitude Users"
      icon={Heart}
      iconClasses="bg-purple-100 text-purple-600"
      highlightColor="purple"
      apiCall={{
        daily: getGratitudeUsersByDate,
        range: getGratitudeUsersByRange
      }}
      {...props}
    />
  );
}