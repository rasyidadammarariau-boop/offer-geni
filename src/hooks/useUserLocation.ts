import { useState, useEffect } from "react";

interface UserLocation {
  country: string | null;
  countryCode: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useUserLocation = (): UserLocation => {
  const [location, setLocation] = useState<UserLocation>({
    country: null,
    countryCode: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const detectLocation = async () => {
      try {
        // Try multiple free geolocation services (all using HTTPS)
        const services = [
          // Service 1: ipapi.co (free tier available, HTTPS)
          async () => {
            const response = await fetch("https://ipapi.co/json/");
            if (!response.ok) throw new Error("Service 1 failed");
            const data = await response.json();
            if (data.country_name && !data.error) {
              return { country: data.country_name, countryCode: data.country_code };
            }
            throw new Error("Service 1 failed");
          },
          // Service 2: geolocation-db.com (free, no API key, HTTPS)
          async () => {
            const response = await fetch("https://geolocation-db.com/json/");
            if (!response.ok) throw new Error("Service 2 failed");
            const data = await response.json();
            if (data.country_name) {
              return { country: data.country_name, countryCode: data.country_code };
            }
            throw new Error("Service 2 failed");
          },
          // Service 3: ip-api.com (free, HTTPS)
          async () => {
            const response = await fetch("https://ip-api.com/json/?fields=status,country,countryCode");
            if (!response.ok) throw new Error("Service 3 failed");
            const data = await response.json();
            if (data.status === "success") {
              return { country: data.country, countryCode: data.countryCode };
            }
            throw new Error("Service 3 failed");
          },
        ];

        // Try each service until one works
        for (const service of services) {
          try {
            const result = await service();
            setLocation({
              country: result.country,
              countryCode: result.countryCode,
              isLoading: false,
              error: null,
            });
            return;
          } catch (error) {
            // Try next service
            continue;
          }
        }

        // If all services fail
        throw new Error("All geolocation services failed");
      } catch (error) {
        console.error("Error detecting location:", error);
        setLocation({
          country: null,
          countryCode: null,
          isLoading: false,
          error: "Gagal mendeteksi lokasi",
        });
      }
    };

    detectLocation();
  }, []);

  return location;
};

