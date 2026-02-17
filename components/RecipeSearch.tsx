"use client";
import React, { useState, FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import Image from "next/image";

interface Recipe {
  uri: string;
  label: string;
  image: string;
  ingredientLines: string[];
  url: string;
}

const examples = ["Biryani", "Chicken Karahi", "Nihari", "Haleem", "Chapli Kabab"];

export default function RecipeSearchComponent() {
  const [query, setQuery] = useState<string>("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setSearched(true);
    setRecipes([]);

    try {
      const searchQuery = query.trim() || "chicken"; // default if blank
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${searchQuery}`
      );
      const data = await res.json();
      console.log(data);

      if (data.meals) {
        const formattedRecipes = data.meals.map((meal: any) => ({
          uri: meal.idMeal,
          label: meal.strMeal,
          image: meal.strMealThumb,
          ingredientLines: [
            meal.strIngredient1,
            meal.strIngredient2,
            meal.strIngredient3,
            meal.strIngredient4,
            meal.strIngredient5,
          ].filter(Boolean),
          url: `https://www.themealdb.com/meal/${meal.idMeal}`,
        }));
        setRecipes(formattedRecipes);
      } else {
        setRecipes([]);
      }
    } catch (error) {
      console.error("Error fetching recipes:", error);
    }

    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-6xl mx-auto p-4 md:p-6">
      <header className="flex flex-col items-center mb-6">
        <h1 className="text-3xl font-bold mb-2">Recipe Search</h1>
        <p className="text-lg mb-4">
          Find delicious recipes by ingredients you have at home.
        </p>
        <div className="mb-4">
          <p>Try searching for:</p>
          <div className="flex space-x-2">
            {examples.map((example) => (
              <span
                key={example}
                className="px-2 py-1 bg-gray-200 rounded-md cursor-pointer hover:bg-gray-300"
                onClick={() => setQuery(example)}
              >
                {example}
              </span>
            ))}
          </div>
        </div>
        <form className="relative w-full max-w-md mb-6" onSubmit={handleSearch}>
          <Input
            type="search"
            placeholder="Search by ingredient..."
            className="pr-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2"
          >
            <SearchIcon className="w-5 h-5" />
          </Button>
        </form>
      </header>

      {loading ? (
        <div className="flex flex-col justify-center items-center w-full h-full">
          <Spinner className="w-10 h-10 mb-4" />
          <p>Loading recipes, please wait...</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {searched && recipes.length === 0 && (
            <p>No recipes found. Try searching with different ingredients.</p>
          )}
          {recipes.map((recipe) => (
            <Card className="group relative" key={recipe.uri}>
              <Image
                src={recipe.image}
                alt={recipe.label}
                width={400}
                height={300}
                className="rounded-t-lg object-cover w-full h-48 group-hover:opacity-50 transition-opacity"
              />
              <CardContent className="p-4">
                <h2 className="text-xl font-bold mb-2">{recipe.label}</h2>
                <p className="text-muted-foreground line-clamp-2">
                  {recipe.ingredientLines.join(", ")}
                </p>
              </CardContent>
              <Link
                href={recipe.url}
                className="absolute inset-0 z-10"
                prefetch={false}
              >
                <span className="sr-only">View recipe</span>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
