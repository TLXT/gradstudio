import { rejectQueryAndGetBody } from '../lib/http.mjs';

export const catalogueRoutes = [
  {
    method: 'GET',
    path: '/api/catalogue',
    roles: null,
    handle({ state, query, rawBody }) {
      rejectQueryAndGetBody(query, rawBody);
      const { studio, services, packages, shootTypes, extras, photos, reviews, presentation } = state.catalogue;
      return {
        status: 200,
        body: {
          studio,
          services: services.map((service) => ({
            ...service,
            packages: packages
              .filter((item) => item.serviceId === service.id)
              .map((item) => {
                const selectedPackage = { ...item };
                delete selectedPackage.price;
                return selectedPackage;
              }),
          })),
          shootTypes,
          extras,
          photos,
          reviews,
          presentation,
        },
      };
    },
  },
];
