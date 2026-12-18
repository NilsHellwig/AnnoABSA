import { expect, test, type Page } from "@playwright/test";
import {
  addButton,
  addTuple,
  annotationItems,
  annotationText,
  fixtureTexts,
  openApp,
  overrideSettings,
  readData,
  resetData,
  saveButton,
  writeData,
} from "./helpers";
import { backendUrl, frontendUrl } from "./env";

// texts[0] = "The pasta was excellent but the service was slow."
//  "pasta" = 4-8, "excellent" = 14-22, "service" = 32-38, "slow" = 44-47, "." = 48
const texts = fixtureTexts();

const ASQP = {
  "sentiment elements": ["aspect_term", "aspect_category", "sentiment_polarity", "opinion_term"],
  implicit_aspect_term_allowed: true,
  implicit_opinion_term_allowed: true,
};
const TASD = { "sentiment elements": ["aspect_term", "aspect_category", "sentiment_polarity"] };

const popup = (page: Page) => page.getByTestId("phrase-popup");
const doneButton = (page: Page) => page.getByTestId("phrase-done-button");
/** Click the character at `index` in the popup's text for `field`. */
const clickChar = (page: Page, field: string, index: number) =>
  page.getByTestId(`phrase-text-${field}`).locator("span").nth(index).click();
/** Highlighted characters in the text to annotate. */
const highlightedChars = (page: Page) => annotationText(page).locator("span[style*='background']");

test.beforeEach(() => resetData());

test.describe("aspect and opinion term (ASQP)", () => {
  test.beforeEach(({ page }) => overrideSettings(page, ASQP));

  test("selects both phrases by token and saves them with positions", async ({ page }) => {
    await openApp(page, texts[0]);
    await page.getByTestId("new-aspect-term").click();
    await expect(popup(page)).toBeVisible();
    await expect(doneButton(page)).toBeDisabled();

    await clickChar(page, "aspect_term", 5); // snaps to the start of "pasta"
    await clickChar(page, "aspect_term", 6); // snaps to the end of "pasta"
    await expect(doneButton(page)).toBeDisabled(); // opinion term still missing
    await clickChar(page, "opinion_term", 16);
    await clickChar(page, "opinion_term", 16);
    await doneButton(page).click();
    await expect(popup(page)).toHaveCount(0);

    await expect(page.getByTestId("new-aspect-term")).toHaveText("pasta");
    await expect(page.getByTestId("new-opinion-term")).toHaveText("excellent");
    await addTuple(page, "food quality", "positive");
    await expect(highlightedChars(page)).toHaveCount("pasta".length + "excellent".length);

    await saveButton(page).click();
    await expect(annotationText(page)).toHaveText(texts[1]);
    expect(readData()[0].label).toEqual([
      {
        aspect_term: "pasta",
        aspect_category: "food quality",
        sentiment_polarity: "positive",
        opinion_term: "excellent",
        at_start: 4,
        at_end: 8,
        ot_start: 14,
        ot_end: 22,
      },
    ]);
  });

  test("an implicit aspect term is saved as NULL without positions", async ({ page }) => {
    await openApp(page, texts[0]);
    await page.getByTestId("new-opinion-term").click();
    await popup(page).getByText("Implicit aspect").click();
    await clickChar(page, "opinion_term", 45);
    await clickChar(page, "opinion_term", 45); // token ends before the period
    await doneButton(page).click();
    await addTuple(page, "service general", "negative");
    await saveButton(page).click();

    await expect(annotationText(page)).toHaveText(texts[1]);
    expect(readData()[0].label).toEqual([
      {
        aspect_term: "NULL",
        aspect_category: "service general",
        sentiment_polarity: "negative",
        opinion_term: "slow",
        ot_start: 44,
        ot_end: 47,
      },
    ]);
  });

  test("editing a saved tuple pre-selects its phrases and updates the positions", async ({ page }) => {
    const data = readData();
    data[0].label = [
      {
        aspect_term: "pasta",
        aspect_category: "food quality",
        sentiment_polarity: "positive",
        opinion_term: "excellent",
        at_start: 4,
        at_end: 8,
        ot_start: 14,
        ot_end: 22,
      },
    ];
    writeData(data);
    await openApp(page, texts[1]);
    await page.getByTestId("previous-button").click();
    await expect(annotationText(page)).toHaveText(texts[0]);

    await page.getByTestId("annotation-item-aspect-term").click();
    await expect(doneButton(page)).toBeEnabled(); // both phrases pre-selected
    await clickChar(page, "aspect_term", 34);
    await clickChar(page, "aspect_term", 34);
    await doneButton(page).click();
    await expect(page.getByTestId("annotation-item-aspect-term")).toHaveText("service");

    await saveButton(page).click();
    await expect(annotationText(page)).toHaveText(texts[1]);
    expect(readData()[0].label).toEqual([
      {
        aspect_term: "service",
        aspect_category: "food quality",
        sentiment_polarity: "positive",
        opinion_term: "excellent",
        at_start: 32,
        at_end: 38,
        ot_start: 14,
        ot_end: 22,
      },
    ]);
  });

  test("clicking the text opens the phrase popup", async ({ page }) => {
    await openApp(page, texts[0]);
    await annotationText(page).click();
    await expect(popup(page)).toBeVisible();
    await expect(page.getByTestId("phrase-text-aspect_term")).toBeVisible();
    await expect(page.getByTestId("phrase-text-opinion_term")).toBeVisible();
  });
});

test.describe("aspect term only (TASD)", () => {
  test("character selection is cleaned of surrounding punctuation", async ({ page }) => {
    await overrideSettings(page, { ...TASD, click_on_token: false });
    await openApp(page, texts[0]);
    await page.getByTestId("new-aspect-term").click();
    await expect(page.getByTestId("phrase-text-opinion_term")).toHaveCount(0);
    await clickChar(page, "aspect_term", 44);
    await clickChar(page, "aspect_term", 48); // includes the period
    await doneButton(page).click();

    await expect(page.getByTestId("new-aspect-term")).toHaveText("slow");
    await addTuple(page, "service general", "negative");
    await expect(annotationItems(page)).toHaveCount(1);
    await saveButton(page).click();
    await expect(annotationText(page)).toHaveText(texts[1]);
    expect(readData()[0].label).toEqual([
      {
        aspect_term: "slow",
        aspect_category: "service general",
        sentiment_polarity: "negative",
        at_start: 44,
        at_end: 47,
      },
    ]);
  });

  test("clicking the text opens the phrase popup for the aspect term", async ({ page }) => {
    await overrideSettings(page, TASD);
    await openApp(page, texts[0]);
    await expect(addButton(page)).toBeDisabled();
    await annotationText(page).click();
    await expect(page.getByTestId("phrase-text-aspect_term")).toBeVisible();
  });
});

test.describe("AI suggestions", () => {
  const predictions = [
    { aspect_category: "food quality", sentiment_polarity: "positive" },
    { aspect_category: "service general", sentiment_polarity: "negative" },
  ];
  const mockPredictions = (page: Page) =>
    page.route(`${backendUrl}/ai_prediction/**`, (route) =>
      route.fulfill({ json: predictions, headers: { "Access-Control-Allow-Origin": frontendUrl } }),
    );

  test("are requested automatically for the next unannotated item and saved as such", async ({ page }) => {
    await overrideSettings(page, { enable_pre_prediction: true });
    await openApp(page, texts[0]);
    await mockPredictions(page);
    await page.getByTestId("save-empty-button").click();
    await expect(annotationText(page)).toHaveText(texts[1]);
    await expect(annotationItems(page)).toHaveCount(2);

    await saveButton(page).click();
    await expect(annotationText(page)).toHaveText(texts[2]);
    expect(readData()[1].label).toEqual(predictions.map((p) => ({ ...p, isLLMGenerated: true })));
  });

  test("are requested automatically when the app opens", async ({ page }) => {
    await overrideSettings(page, { enable_pre_prediction: true });
    await mockPredictions(page);
    await openApp(page, texts[0]);
    await expect(annotationItems(page)).toHaveCount(2);
  });

  test("the AI button skips suggestions that are already in the list", async ({ page }) => {
    await overrideSettings(page, { enable_pre_prediction: true, disable_ai_automatic_prediction: true });
    await mockPredictions(page);
    await openApp(page, texts[0]);
    await expect(annotationItems(page)).toHaveCount(0);
    await page.getByTestId("ai-button").click();
    await expect(annotationItems(page)).toHaveCount(2);
    await page.getByTestId("ai-button").click();
    await expect(page.getByTestId("ai-button")).toBeEnabled();
    await expect(annotationItems(page)).toHaveCount(2);
  });
});
