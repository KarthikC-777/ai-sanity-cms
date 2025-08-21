export const BASE_COLLECTION_FIELDS = `
  _id,
  title,
  description,
  _type,
  
  // Client details
  client-> {
    _id,
    name,
    description,
    _type,
    ...
  },

  // Services offered
  services[]-> {
    _id,
    name,
    description,
    _type,
    ...
  },

  // Awards information
  awards[]-> {
    _id,
    name,
    description,
    year,
    _type,
    company-> {
      _id,
      name,
      description,
      _type,
      slug,
      industry-> {
        _id,
        name,
        description,
        slug,
        _type
      }
    }
  },

  // Content details
    "contentDetails":content[]-> {
    _id,
    name,
    description,
    _type,
    awards,
    companies[]-> { ... },
    awards[]-> { ... },
    capabilities[]-> { ... },
    tags[]-> { ... },
    quote {
      ...,
      url->{ ..., image { ..., image { ..., asset->{ ... } } } },
      image { ..., image { ..., asset->{ ... } } },
      secondaryImage { ..., image { ..., asset->{ ... } } },
      person-> {
        ..., company->{ ... }, image { ..., image { ..., asset->{ ... } } }
      }
    },
    headline,
    photo { ..., image { ..., asset->{ ... } } },
    block,
    metric {
      ..., link->{ ..., image { ..., image { ..., asset->{ ... } } } }
    },
    list,
    converter {
      _id,
      _type,
      form->{ ..., fields[]->{ ... } },
      social[]->{ ..., image { ..., image { ..., asset->{ ... } } } },
      legal,
      description,
      cta->{ ..., image { ..., image { asset->{ ... } } } },
      subheader
    },
    medium-> { ... }
  },

  // SEO details
  seo,
  
  // Path details
  path-> {
    _id,
    slug,
    ...
  },

  notes,
  approved,
  review
`;
