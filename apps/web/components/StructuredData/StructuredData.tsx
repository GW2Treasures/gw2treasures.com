import type { FC } from 'react';
import type { Thing, WithContext } from 'schema-dts';

export interface StructuredDataProps {
  data: Thing & object,
}

export const StructuredData: FC<StructuredDataProps> = ({ data }) => {
  const dataWithContext: WithContext<Thing> = {
    '@context': 'https://schema.org',
    ...data
  };

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      // escape `<`, so strings in the data can't close the script tag and inject HTML
      __html: JSON.stringify(dataWithContext).replace(/</g, '\\u003c')
    }}/>
  );
};
