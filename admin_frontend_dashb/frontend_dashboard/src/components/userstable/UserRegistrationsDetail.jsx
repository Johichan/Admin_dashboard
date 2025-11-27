// src/components/analytics/UserRegistrationsDetail.jsx
import UserDetailTable from "../UserDetailTable";
import { Users } from "lucide-react";
import { getUserRegistrationsDetail } from "../../api/Date_filter_api";

export default function UserRegistrationsDetail(props) {
  return (
    <UserDetailTable
      {...props}
      title="User Registrations"
      icon={Users}
      highlightColor="indigo"
      // Pass category-specific columns and API call structure
      columns={[
        ["first_name", "First Name"],
        ["last_name", "Last Name"],
        ["email", "Email"],
        ["mobile", "Mobile"],
        ["country", "Country"],
        ["age", "Age"],
        ["gender", "Gender"],
      ]}
      apiCall={{
        daily: (date) =>
          getUserRegistrationsDetail({
            day: date,
            mode: "daily",
          }),
        range: (startDate, endDate) =>
          getUserRegistrationsDetail({
            start_date: startDate,
            end_date: endDate,
            mode: "range",
          }),
      }}
    />
  );
}
