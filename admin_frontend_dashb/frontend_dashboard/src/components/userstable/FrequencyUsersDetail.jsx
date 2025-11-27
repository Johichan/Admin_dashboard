import UserDetailTable from "../UserDetailTable";
import { Zap } from "lucide-react";
import { getFrequencyUsersByDate, getFrequencyUsersByRange } from "../../api";

export default function FrequencyUsersDetail(props) {
  return (
    <UserDetailTable
      title="Frequency Users"
      icon={Zap}
      iconClasses="bg-green-100 text-green-600"
      highlightColor="green"
      apiCall={{
        daily: getFrequencyUsersByDate,
        range: getFrequencyUsersByRange
      }}
      {...props}
    />
  );
}