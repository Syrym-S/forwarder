import dayjs from "dayjs";
import { transportationParameters } from "../../const/leads/transportation-parameters";

export const useFormDefaultValues = (lead = null, files = []) => {
  return {
    ...Object.fromEntries(transportationParameters.map(({ name }) => [name, lead?.[name]?.name ?? lead?.[name] ?? ""])),
    auto_start: lead?.auto_start === true,
    pass_verify: lead?.pass_verify === true,
    is_international: lead?.is_international ?? null,
    start_at: lead?.start_at ?? null,
    end_at: lead?.end_at ?? null,
    driver: lead?.driver,
    summ: lead?.summ || null,
    currency: lead?.currency || null,
    vat: lead?.vat,
    to_location: {
      address: lead?.to_location?.address || lead?.to_location?.city || null,
      city: lead?.to_location?.city || null,
      country: lead?.to_location?.country || null,
      lat: lead?.to_location?.lat || null,
      lon: lead?.to_location?.lon || null,
      region: lead?.to_location?.region || null,
    },
    waypoints:
      lead?.waypoints?.map((waypoint) => ({
        address: waypoint.address || waypoint.city || null,
        city: waypoint.city || "",
        type: waypoint.type || "check_passes",
        country: waypoint.country || "",
        lat: waypoint.lat || null,
        lon: waypoint.lon || null,
        region: waypoint.region || null,
      })) || [],
    from_location: {
      address: lead?.from_location?.address || lead?.from_location?.city || null,
      city: lead?.from_location?.city || null,
      country: lead?.from_location?.country || null,
      lat: lead?.from_location?.lat || null,
      lon: lead?.from_location?.lon || null,
      region: lead?.from_location?.region || null,
    },
    customer: lead?.customer,
    price: lead?.price,
    transportation_price: lead?.transportation_price || null,
    documents: files || [],
    point_schedules:
      lead?.point_schedules?.map((point) => ({
        point_index: point.point_index,
        start_at: point.start_at
          ? dayjs(point.start_at).format("YYYY-MM-DD")
          : "",
        end_at: point.end_at ? dayjs(point.end_at).format("YYYY-MM-DD") : "",
      })) || [],
    cargos: lead?.cargos?.map((cargo) => ({
      cargo_price: cargo?.cargo_price || null,
      type: cargo?.type || null,
      name: cargo?.name || "",
      tnved_code: cargo?.tnved?.code ?? cargo?.tnved_code ??
        (typeof cargo?.tnved === "string" ? cargo.tnved : ""),
      description: cargo.description || "",
      weight_kg: cargo?.weight_kg || null,
      length_cm: cargo?.length_cm || null,
      width_cm: cargo?.width_cm || null,
      height_cm: cargo?.height_cm || null,
    })) || [
      {
        cargo_type: null,
        name: "",
        comment: "",
        weight_kg: null,
        length_cm: null,
        width_cm: null,
        height_cm: null,
      },
    ],
  };
};
