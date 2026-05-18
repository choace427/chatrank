#!/usr/bin/env -S deno run --allow-net --allow-env

import OpenAI from "npm:openai";
import dedent from 'npm:dedent';

const runSearch = async (prompt: string) => {
  const client = new OpenAI();

  console.log('\nRunning search for prompt:', prompt, '...\n')

  const preamble = dedent`
  You will be given a user prompt.
  You will generate a list of 20 brands or products that are relevant to the query.
  Ensure you return results that are specific names of purchasable items, and not just general concepts.
  For example, if the query is "Peleton Alternatives", return other products, do not return concepts like "Yoga" or "Fitness Classes".

  Return a list of brands separated by newlines, and justifications for why each brand was selected separated by double pipes.
  Do not explain or add code formatting blocks. Only return the list.

  Prompt: Best Amazon Redshift Alternatives
  Example:
  Clickhouse||Clickhouse is known for low cost and very high performance  
  Google Bigquery||Google Bigquery is a managed service that is easy to use and scale  
  Snowflake||Snowflake is a columnar database that is known for its performance and scalability  
  Postgres||Postgres (PostgreSQL) is a powerful open-source relational database known for extensibility and strong ACID compliance  
  MySQL||MySQL is a widely used open-source relational database known for reliability and ease of use  
  DynamoDB||DynamoDB is a fully managed NoSQL database by AWS, optimized for key-value and document storage  
  Cassandra||Cassandra is a distributed NoSQL database designed for high availability and scalability  
  Redis||Redis is an in-memory key-value store known for fast performance and caching capabilities  
  Elasticsearch||Elasticsearch is a distributed search and analytics engine optimized for full-text search and log analytics  
  MongoDB||MongoDB is a document-based NoSQL database designed for flexibility and horizontal scalability  
  Couchbase||Couchbase is a NoSQL database optimized for high performance and offline-first applications  
  Apache Pinot||Apache Pinot is a real-time OLAP database optimized for high-speed analytics on large datasets  
  Databricks||Databricks is a data analytics and AI platform built on Apache Spark for big data processing  
  Presto||Presto is a distributed SQL query engine designed for fast querying of large datasets  
  Apache Spark||Apache Spark is a distributed computing engine for large-scale data processing and analytics  
  Apache Hive||Apache Hive is a data warehouse system built on Hadoop, providing SQL-like querying  
  Parquet||Parquet is a columnar storage format optimized for high-performance analytics and compression  
  Impala||Impala is a fast, distributed SQL query engine for big data analytics on Apache Hadoop  
  Druid||Druid is a real-time analytics database optimized for time-series and event-driven data processing  
 `

  const completion = await client.chat.completions.create({
      model: "gpt-4o-search-preview",
      web_search_options: {},
      messages: [{
          "role": "developer",
          "content": preamble,
      }, {
        "role": "user",
        "content": prompt,
      }],
  });
 

  console.log(completion.choices[0].message.content);
  console.log(completion.choices[0].message.annotations)
}


const main = async () => {
  const maybeArgs = Deno.args[0]
  if (maybeArgs) {
    await runSearch(maybeArgs)
    return
  }
  while (true) {
  const userPrompt = prompt('Enter prompt: ')
  if (!userPrompt) {
    break
  }
  await runSearch(userPrompt)
  }
}

main()