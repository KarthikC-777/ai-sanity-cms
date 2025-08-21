import { groq } from "next-sanity";
import { BASE_COLLECTION_FIELDS } from "./fields";

export const PATHS_QUERY = groq`*[_type == "path"]`;

export const PATH_QUERY = groq`*[_type == "collection" && defined(path) && path._ref == $_id]{..., path->}`;
export const COLLECTIONS_QUERY = groq`*[_type == "collection" && defined(slug)]`;

export const COLLECTION_QUERY = groq`*[_type == "collection" && slug.current == $slug][0]{
  _id, 
  title, 
  description, 
  slug, 
  path->{name, path}, 
  content[]->{
    ...,
    quote,
    medium->{
      _id,
      name,
      title,
      description,
    }
  }
}`;

export const CONTAINER_QUERY = groq`*[_id == $_id][0]{
  ...,
  'collections': *[_type == "collection" && defined(content)]{..., path->},
}`;

export const NOTEBOOK_CONTENT_QUERY = `*[_id in $refs] { _id, name, list, photo, block, headline,video,metric,quote}`;

export const COLLECTION_CONTENT_DETAIL_QUERY = `*[_type == 'collection']{
${BASE_COLLECTION_FIELDS}
}`;

export const COLLECTION_CONTENT_DETAIL_QUERY_BY_ID = `*[_type == 'collection' && (_id == $_id )]{
  ${BASE_COLLECTION_FIELDS}
  }`;

export const FETCH_UNMAPPED_CONTAINER_QUERY = `*[_type == "container" && !(_id in *[_type == "collection"].content[]._ref) && !(_id in *[_type == "seo"].openGraph.photo._ref) ]`;

export const COLLECTIONS_BY_PATH_REF__QUERY = `*[_type == "collection" && path._ref==$pathRef]{
  _id,
  title,
  description,
  slug,
}`;

export const GET_MEDIUM_BY_ID = `*[_type=="medium" && _id == $_id ][0]`;

const CONTAINER_FIELDS = `
  ...,
  photo {
    ...,
    image {
      ...,
      asset->
    }
  },
  metric {
    ...,
    link->{
      ...,
      image{
        image {
          ...,
          asset->
        }
      }
    }    
  },
  quote {
    ...,
    person->
  },
  medium->,
  awards[]->{
    ...,
    company->{
      ...,
      industry->
    }
  },
  companies[]->{
    ...,
    industries[]->
  },
  capabilities[]->{
    ...,
    services[]->,
    capabilities[]->
  },
  tags[]->
`;

export const GET_CONTAINER_DETAIL_BY_ID_QUERY = `
  *[_type == "container" && _id == $_id] {
    ${CONTAINER_FIELDS}
  }
`;

export const GET_ALL_CONTAINER_DETAIL_QUERY = `
  {
    "containers": *[_type == "container"] | order(_createdAt desc) [$offset...$end] {
      ${CONTAINER_FIELDS}
    },
    "total": count(*[_type == "container"])
  }
`;

export const GET_SCREEN_DEFINITIONS = `
  *[_type=="screen"] | order(_id asc) {
  _id,
  name,
  slug,
  description,
  "types": *[_type=="screenType" && references(^._id)]{
    _id,
    name,
    slug,
    description,
    "variants":*[_type=="variant" && references(^._id)]{
      _id,
      variant,
      slug,
      description,
      containers[]{
        ...,
        medium->{
          _id,
          name,
          title,
          description
        }
      }
    }
  }
}
`;

export const GET_ROLE_DEFINITIONS = `*[_type=='settings']{
  rolePermissions
}`;

export const GET_SANITY_PATHS = `*[_type=='path']{
  _id,name
}`;

export const GET_SANITY_FLOW = `*[_type=='template']{
  _id,name
}`;
