// src//queries.ts
export const GET_COMPONENT_DETAILS = `
  component(id: $id) {
    id
    name {
      translation(locale: "es")
    }
    __typename
    participatorySpace {
      id
      type
    }
  }
`;

export const GET_ASSEMBLY_COMPONENTS = `
  assembly(id: $id) {
    components {
      id
      name {
        translation(locale: "es")
      }
      __typename
    }
  }
`;

export const GET_COMPONENTS_WITH_GEOLOCATION = `
  assembly(id: $id) {
    components(filter: {withGeolocationEnabled: true}) {
      id
      name {
        translation(locale: "es")
      }
      __typename
    }
  }
`;
